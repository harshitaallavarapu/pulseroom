import { Router } from 'express';
import { create, list, end, remove } from '../controllers/room.controller.js';
import { listForHost, moderate } from '../controllers/question.controller.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { createRoomSchema } from '../validators/room.validator.js';
import { moderateQuestionSchema } from '../validators/question.validator.js';

const router = Router();

// EVERY route in this file requires a logged-in host
router.use(requireAuth);

// Rooms
router.post('/',         validate(createRoomSchema), create); // POST   /api/rooms
router.get('/',          list);                              // GET    /api/rooms
router.patch('/:id/end', end);                               // PATCH  /api/rooms/:id/end
router.delete('/:id',    remove);                            // DELETE /api/rooms/:id

// Questions in a room (host moderation)
router.get('/:id/questions', listForHost);                                         // GET   /api/rooms/:id/questions
router.patch('/:id/questions/:questionId', validate(moderateQuestionSchema), moderate); // PATCH /api/rooms/:id/questions/:questionId

export default router;