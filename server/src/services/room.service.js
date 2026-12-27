import mongoose from 'mongoose';
import { Room } from '../models/Room.js';
import { ApiError } from '../utils/ApiError.js';
import { generateRoomCode } from '../utils/roomCode.js';

const MAX_CODE_ATTEMPTS = 5;

// Create a room with a unique code. On the rare code clash, try a new code.
export const createRoom = async (hostId, { title }) => {
  for (let attempt = 1; attempt <= MAX_CODE_ATTEMPTS; attempt++) {
    try {
      return await Room.create({ title, host: hostId, code: generateRoomCode() });
    } catch (err) {
      const isCodeClash = err.code === 11000 && err.keyPattern?.code;
      if (!isCodeClash) throw err; // a different problem → let the error handler deal with it
      // otherwise: loop again with a fresh code
    }
  }
  throw new ApiError(503, 'Could not generate a unique room code. Please try again');
};

// All rooms belonging to this host, newest first
export const listRoomsForHost = (hostId) =>
  Room.find({ host: hostId }).sort({ createdAt: -1 });

// Find a room ONLY if this host owns it. Otherwise 404 — never reveal other hosts' rooms.
export const getOwnedRoom = async (hostId, roomId) => {
  if (!mongoose.isValidObjectId(roomId)) {
    throw new ApiError(404, 'Room not found');
  }
  const room = await Room.findOne({ _id: roomId, host: hostId });
  if (!room) {
    throw new ApiError(404, 'Room not found');
  }
  return room;
};

export const endRoom = async (hostId, roomId) => {
  const room = await getOwnedRoom(hostId, roomId);
  if (room.status === 'ended') {
    throw new ApiError(409, 'This room has already ended');
  }
  room.status = 'ended';
  room.endedAt = new Date();
  return room.save();
};

export const deleteRoom = async (hostId, roomId) => {
  const room = await getOwnedRoom(hostId, roomId);
  await room.deleteOne();
};