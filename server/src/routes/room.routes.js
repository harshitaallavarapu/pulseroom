import { Router } from 'express';
import { create, list, end, remove } from '../controllers/room.controller.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';
import { createRoomSchema } from '../validators/room.validator.js';

const router = Router();

// EVERY route in this file requires a logged-in host
router.use(requireAuth);

router.post('/',         validate(createRoomSchema), create); // POST   /api/rooms
router.get('/',          list);                              // GET    /api/rooms
router.patch('/:id/end', end);                               // PATCH  /api/rooms/:id/end
router.delete('/:id',    remove);                            // DELETE /api/rooms/:id

export default router;