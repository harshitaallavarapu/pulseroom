import { createPoll, closePoll, listPollsForHost } from '../services/poll.service.js';
import { getIO, channelFor } from '../sockets/index.js';

// These run AFTER requireAuth, so req.user is the logged-in host.

// GET /api/rooms/:id/polls — the host's poll history for this room
export const listForHost = async (req, res) => {
  const polls = await listPollsForHost(req.user._id, req.params.id);
  res.json({ polls });
};

// POST /api/rooms/:id/polls — launch a new poll
export const create = async (req, res) => {
  const { poll, roomCode } = await createPoll(req.user._id, req.params.id, req.body);

  // Every phone in the room shows the new poll immediately
  getIO()?.to(channelFor(roomCode)).emit('poll:started', { poll });

  res.status(201).json({ poll });
};

// PATCH /api/rooms/:id/polls/:pollId/close — stop voting, show final results
export const close = async (req, res) => {
  const { poll, roomCode } = await closePoll(req.user._id, req.params.id, req.params.pollId);

  getIO()?.to(channelFor(roomCode)).emit('poll:updated', { poll });

  res.json({ poll });
};