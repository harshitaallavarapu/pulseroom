import { Router } from 'express';
import { getByCode } from '../controllers/room.controller.js';

const router = Router();

// PUBLIC — no login needed. The audience looks up a room by its code.
router.get('/:code', getByCode); // GET /api/join/:code

export default router;