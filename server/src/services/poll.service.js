import mongoose from 'mongoose';
import { Poll } from '../models/Poll.js';
import { Room } from '../models/Room.js';
import { ApiError } from '../utils/ApiError.js';
import { getOwnedRoom } from './room.service.js';

const AFTER_UPDATE = { returnDocument: 'after' };
const ONE_OPEN_POLL = 'Close the current poll before starting a new one';

// ============ Host (used by REST, behind requireAuth) ============

export const createPoll = async (hostId, roomId, { question, options }) => {
  const room = await getOwnedRoom(hostId, roomId);
  if (room.status !== 'live') throw new ApiError(409, 'This room has ended');

  // Friendly early check…
  if (await Poll.exists({ room: room._id, status: 'open' })) {
    throw new ApiError(409, ONE_OPEN_POLL);
  }

  try {
    const poll = await Poll.create({
      room: room._id,
      question,
      options: options.map((text) => ({ text })), // ["Yes","No"] → [{ text:"Yes" }, { text:"No" }]
    });
    return { poll, roomCode: room.code };
  } catch (err) {
    // …and the database index is the real guarantee (e.g. a double-click race)
    if (err.code === 11000) throw new ApiError(409, ONE_OPEN_POLL);
    throw err;
  }
};

export const closePoll = async (hostId, roomId, pollId) => {
  const room = await getOwnedRoom(hostId, roomId);
  if (!mongoose.isValidObjectId(pollId)) throw new ApiError(404, 'Poll not found');

  const poll = await Poll.findOneAndUpdate(
    { _id: pollId, room: room._id, status: 'open' },
    { $set: { status: 'closed', closedAt: new Date() } },
    AFTER_UPDATE
  );
  if (!poll) throw new ApiError(404, 'There is no open poll with that id');

  return { poll, roomCode: room.code };
};

// All polls in a room, newest first (for the host's history)
export const listPollsForHost = async (hostId, roomId) => {
  const room = await getOwnedRoom(hostId, roomId);
  return Poll.find({ room: room._id }).sort({ createdAt: -1 });
};

// ============ Audience (used by Socket.io) ============

// The poll to show: the OPEN one if there is one, otherwise the latest closed one (to show results).
// Also returns which option THIS participant picked (or null).
export const getCurrentPoll = async (roomCode, participantId) => {
  const room = await Room.findOne({ code: roomCode }).select('_id');
  if (!room) throw new ApiError(404, 'Room not found');

  // 'open' sorts after 'closed' alphabetically, so status: -1 puts the open poll first
  const poll = await Poll.findOne({ room: room._id })
    .sort({ status: -1, createdAt: -1 })
    .select('+voters');
  if (!poll) return { poll: null, myVote: null };

  const mine = participantId ? poll.voters.find((v) => v.participantId === participantId) : null;
  return { poll, myVote: mine ? mine.option : null }; // toJSON still hides `voters`
};

// One vote per participant — a single atomic update, so double-taps can't count twice
export const votePoll = async (roomCode, participantId, pollId, option) => {
  if (!mongoose.isValidObjectId(pollId)) throw new ApiError(404, 'Poll not found');

  const room = await Room.findOne({ code: roomCode }).select('_id status');
  if (!room) throw new ApiError(404, 'Room not found');
  if (room.status !== 'live') throw new ApiError(409, 'This session has ended');

  const poll = await Poll.findOneAndUpdate(
    {
      _id: pollId,
      room: room._id,
      status: 'open',
      [`options.${option}`]: { $exists: true },         // the option really exists
      'voters.participantId': { $ne: participantId },   // this person hasn't voted yet
    },
    {
      $push: { voters: { participantId, option } },
      $inc: { [`options.${option}.votes`]: 1, totalVotes: 1 },
    },
    AFTER_UPDATE
  );
  if (poll) return poll;

  // The update didn't match — find out WHY, to give a clear message
  const existing = await Poll.findOne({ _id: pollId, room: room._id }).select('+voters');
  if (!existing) throw new ApiError(404, 'Poll not found');
  if (existing.status !== 'open') throw new ApiError(409, 'This poll is closed');
  if (existing.voters.some((v) => v.participantId === participantId)) {
    throw new ApiError(409, 'You have already voted in this poll');
  }
  throw new ApiError(400, 'That option does not exist');
};