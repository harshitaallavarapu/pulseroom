import { createRoom, listRoomsForHost, endRoom, deleteRoom } from '../services/room.service.js';

// All of these run AFTER requireAuth, so req.user is the logged-in host.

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
  res.json({ room });
};

// DELETE /api/rooms/:id
export const remove = async (req, res) => {
  await deleteRoom(req.user._id, req.params.id);
  res.status(204).end();
};