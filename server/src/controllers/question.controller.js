import { listQuestionsForHost, moderateQuestion } from '../services/question.service.js';
import { getIO, channelFor } from '../sockets/index.js';

// These run AFTER requireAuth, so req.user is the logged-in host.

// GET /api/rooms/:id/questions — ALL questions (including hidden) for the room's owner
export const listForHost = async (req, res) => {
  const { room, questions } = await listQuestionsForHost(req.user._id, req.params.id);
  res.json({ room, questions });
};

// PATCH /api/rooms/:id/questions/:questionId — mark answered / hide / show, pin / unpin
export const moderate = async (req, res) => {
  const { question, roomCode } = await moderateQuestion(
    req.user._id,
    req.params.id,
    req.params.questionId,
    req.body // already validated by moderateQuestionSchema
  );

  // Tell every phone in the room right away
  getIO()?.to(channelFor(roomCode)).emit('question:updated', { question });

  res.json({ question });
};