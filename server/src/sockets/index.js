import { Server } from 'socket.io';
import { env } from '../config/env.js';
import { getRoomByCode } from '../services/room.service.js';
import { listQuestionsForAudience, askQuestion, toggleVote } from '../services/question.service.js';
import { getCurrentPoll, votePoll } from '../services/poll.service.js'; // NEW
import { askQuestionSchema } from '../validators/question.validator.js';
import { pollVoteSchema } from '../validators/poll.validator.js'; // NEW
import { isParticipantId } from '../utils/participant.js';

let io = null;

// Lets REST controllers broadcast too (e.g. when the host moderates a question)
export const getIO = () => io;

// "X4TXXB" → "room:X4TXXB" (the Socket.io group for that room)
export const channelFor = (roomCode) => `room:${roomCode}`;

// Count how many sockets are currently in a channel
const countInRoom = (channel) => io.sockets.adapter.rooms.get(channel)?.size ?? 0;

// Acks are optional — use a do-nothing function if the client didn't send one
const toReply = (ack) => (typeof ack === 'function' ? ack : () => {});

// ApiErrors have safe messages; anything unexpected gets a generic one
const errorReply = (err, fallback) => ({ ok: false, message: err.statusCode ? err.message : fallback });

// Simple spam guard: allow at most `limit` actions per `windowMs` for THIS connection
const allow = (socket, key, limit, windowMs) => {
  const now = Date.now();
  const recent = (socket.data[key] ?? []).filter((time) => now - time < windowMs);
  if (recent.length >= limit) {
    socket.data[key] = recent;
    return false;
  }
  recent.push(now);
  socket.data[key] = recent;
  return true;
};

export const initSocket = (httpServer) => {
  // Attach Socket.io to the SAME server Express uses
  io = new Server(httpServer, {
    cors: { origin: env.CLIENT_URL, credentials: true },
  });

  io.on('connection', (socket) => {
    console.log(`🔌 Connected: ${socket.id}`);

    // ---------- Join a room ----------
    // Accepts "X4TXXB" (old style) or { code: "X4TXXB", participantId: "<uuid>" }
    socket.on('room:join', async (payload, ack) => {
      const reply = toReply(ack);
      const { code: rawCode, participantId } =
        payload && typeof payload === 'object' ? payload : { code: payload };

      try {
        const room = await getRoomByCode(rawCode);
        if (room.status !== 'live') {
          return reply({ ok: false, message: 'This session has ended' });
        }

        const channel = channelFor(room.code);
        socket.join(channel);

        // Remember WHO this connection is and WHICH room it's in.
        // Question, vote and poll events use these — never ids sent with each message.
        socket.data.participantId = isParticipantId(participantId) ? participantId : null;
        socket.data.roomCode = room.code;

        const participants = countInRoom(channel);
        io.to(channel).emit('room:presence', { roomCode: room.code, participants });

        // Current questions + which ones THIS person already upvoted
        const { questions, myVotes } = await listQuestionsForAudience(
          room.code,
          socket.data.participantId
        );

        // NEW: the current poll (open, or the last closed one) + what THIS person picked
        const { poll, myVote: myPollVote } = await getCurrentPoll(
          room.code,
          socket.data.participantId
        );

        reply({ ok: true, room, participants, questions, myVotes, poll, myPollVote });
      } catch (err) {
        reply(errorReply(err, 'Could not join the room'));
      }
    });

    // ---------- Ask a question ----------
    // Payload: { text: "..." }  (a plain string also works, handy for Postman)
    socket.on('question:new', async (payload, ack) => {
      const reply = toReply(ack);
      const { roomCode, participantId } = socket.data;
      if (!roomCode || !participantId) {
        return reply({ ok: false, message: 'Join the room first' });
      }

      const body = typeof payload === 'string' ? { text: payload } : payload ?? {};
      const parsed = askQuestionSchema.safeParse(body);
      if (!parsed.success) {
        return reply({ ok: false, message: parsed.error.issues[0].message });
      }

      if (!allow(socket, 'askTimes', 3, 60_000)) {
        return reply({ ok: false, message: 'Slow down — you can ask 3 questions per minute' });
      }

      try {
        const question = await askQuestion(roomCode, participantId, parsed.data);
        io.to(channelFor(roomCode)).emit('question:created', { question });
        reply({ ok: true, question });
      } catch (err) {
        reply(errorReply(err, 'Could not post your question'));
      }
    });

    // ---------- Upvote (or remove upvote) ----------
    // Payload: { questionId: "..." }
    socket.on('question:vote', async (payload, ack) => {
      const reply = toReply(ack);
      const { roomCode, participantId } = socket.data;
      if (!roomCode || !participantId) {
        return reply({ ok: false, message: 'Join the room first' });
      }

      if (!allow(socket, 'voteTimes', 30, 60_000)) {
        return reply({ ok: false, message: 'Too many votes — please wait a moment' });
      }

      try {
        const { question, voted } = await toggleVote(roomCode, participantId, payload?.questionId);
        io.to(channelFor(roomCode)).emit('question:updated', { question });
        reply({ ok: true, voted, question });
      } catch (err) {
        reply(errorReply(err, 'Could not register your vote'));
      }
    });

    // ---------- NEW: Vote in a poll ----------
    // Payload: { pollId: "...", option: 0 }   (option = position of the choice: 0, 1, 2…)
    socket.on('poll:vote', async (payload, ack) => {
      const reply = toReply(ack);
      const { roomCode, participantId } = socket.data;
      if (!roomCode || !participantId) {
        return reply({ ok: false, message: 'Join the room first' });
      }

      const parsed = pollVoteSchema.safeParse(payload ?? {});
      if (!parsed.success) {
        return reply({ ok: false, message: parsed.error.issues[0].message });
      }

      if (!allow(socket, 'pollVoteTimes', 10, 60_000)) {
        return reply({ ok: false, message: 'Too many attempts — please wait a moment' });
      }

      try {
        const { pollId, option } = parsed.data;
        const poll = await votePoll(roomCode, participantId, pollId, option);
        io.to(channelFor(roomCode)).emit('poll:updated', { poll }); // everyone's bars move
        reply({ ok: true, option, poll });
      } catch (err) {
        reply(errorReply(err, 'Could not register your vote'));
      }
    });

    // ---------- Leaving ----------
    socket.on('disconnecting', () => {
      for (const channel of socket.rooms) {
        if (channel.startsWith('room:')) {
          socket.to(channel).emit('room:presence', {
            roomCode: channel.slice(5),
            participants: countInRoom(channel) - 1,
          });
        }
      }
    });

    socket.on('disconnect', (reason) => {
      console.log(`❌ Disconnected: ${socket.id} (${reason})`);
    });
  });

  return io;
};