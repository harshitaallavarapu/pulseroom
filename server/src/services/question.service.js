import mongoose from 'mongoose';
import { Question } from '../models/Question.js';
import { Room } from '../models/Room.js';
import { ApiError } from '../utils/ApiError.js';
import { getOwnedRoom } from './room.service.js';

// Pinned first, then most upvoted, then newest
const SORT = { pinned: -1, upvotes: -1, createdAt: -1 };

const AFTER_UPDATE = { returnDocument: 'after' }; // return the question AFTER the change

// Internal: room by code (we only need its id and status here)
const findRoomByCode = async (code) => {
  const room = await Room.findOne({ code }).select('_id status');
  if (!room) throw new ApiError(404, 'Room not found');
  return room;
};

// ============ Audience (used by Socket.io) ============

// Everything except hidden questions, plus the ids of questions THIS participant upvoted
export const listQuestionsForAudience = async (roomCode, participantId) => {
  const room = await findRoomByCode(roomCode);

  const questions = await Question.find({ room: room._id, status: { $ne: 'hidden' } }).sort(SORT);

  const myVotes = participantId
    ? (await Question.find({ room: room._id, voters: participantId }).select('_id')).map((q) =>
        String(q._id)
      )
    : [];

  return { questions, myVotes };
};

export const askQuestion = async (roomCode, participantId, { text }) => {
  const room = await findRoomByCode(roomCode);
  if (room.status !== 'live') throw new ApiError(409, 'This session has ended');

  return Question.create({ room: room._id, text, authorId: participantId });
};

// Toggle a vote. Each step is ONE atomic database operation → no double votes, even on fast double-taps.
export const toggleVote = async (roomCode, participantId, questionId) => {
  if (!mongoose.isValidObjectId(questionId)) throw new ApiError(404, 'Question not found');

  const room = await findRoomByCode(roomCode);
  if (room.status !== 'live') throw new ApiError(409, 'This session has ended');

  const base = { _id: questionId, room: room._id, status: { $ne: 'hidden' } };

  // 1. Not voted yet? → add the vote (only matches if participantId is NOT in voters)
  let question = await Question.findOneAndUpdate(
    { ...base, voters: { $ne: participantId } },
    { $addToSet: { voters: participantId }, $inc: { upvotes: 1 } },
    AFTER_UPDATE
  );
  if (question) return { question, voted: true };

  // 2. Already voted? → remove the vote (only matches if participantId IS in voters)
  question = await Question.findOneAndUpdate(
    { ...base, voters: participantId },
    { $pull: { voters: participantId }, $inc: { upvotes: -1 } },
    AFTER_UPDATE
  );
  if (question) return { question, voted: false };

  // 3. Neither matched. Either the question really doesn't exist (or is hidden)…
  //    …or another tap from the same person changed it between steps 1 and 2.
  //    Look once more and report the CURRENT state instead of a wrong "not found".
  const current = await Question.findOne(base).select('+voters');
  if (!current) throw new ApiError(404, 'Question not found');

  const voted = current.voters.includes(participantId);
  return { question: current, voted };
};

// ============ Host (used by REST, behind requireAuth) ============

// ALL questions, including hidden ones — only for the room's owner
export const listQuestionsForHost = async (hostId, roomId) => {
  const room = await getOwnedRoom(hostId, roomId); // ownership check (404 if not theirs)
  const questions = await Question.find({ room: room._id }).sort(SORT);
  return { room, questions };
};

// Change status and/or pinned. Returns the room code so the caller can broadcast the change.
export const moderateQuestion = async (hostId, roomId, questionId, changes) => {
  const room = await getOwnedRoom(hostId, roomId);
  if (!mongoose.isValidObjectId(questionId)) throw new ApiError(404, 'Question not found');

  const question = await Question.findOneAndUpdate(
    { _id: questionId, room: room._id },
    { $set: changes },
    AFTER_UPDATE
  );
  if (!question) throw new ApiError(404, 'Question not found');

  return { question, roomCode: room.code };
};