import {
  createRoom,
  listRoomsForHost,
  endRoom,
  deleteRoom,
  getRoomByCode,
} from '../services/room.service.js';
import { getIO, channelFor } from '../sockets/index.js';

// ---------- Host-only (these run AFTER requireAuth, so req.user is set) ----------

// POST /api/rooms
export const create = async (req, res) => {
  const room = await createRoom(req.user._id, req.body);
  res.status(201).json({ room });
};

// GET /api/rooms
export const list = async (req, res) => {
  const rooms = await listRoomsForHost(req.user._id);
  res.json({ rooms });
};

// PATCH /api/rooms/:id/end
export const end = async (req, res) => {
  const room = await endRoom(req.user._id, req.params.id);

  // Tell every phone in the room that the session is over
  getIO()?.to(channelFor(room.code)).emit('room:ended', { roomCode: room.code });

  res.json({ room });
};

// DELETE /api/rooms/:id
export const remove = async (req, res) => {
  await deleteRoom(req.user._id, req.params.id);
  res.status(204).end();
};

// ---------- Public (no login) ----------

// GET /api/join/:code — the audience looks up a room by its code
export const getByCode = async (req, res) => {
  const room = await getRoomByCode(req.params.code);
  res.json({ room });
};