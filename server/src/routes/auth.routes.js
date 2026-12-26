import { Router } from 'express';
import { register, login, logout, me } from '../controllers/auth.controller.js';
import { validate } from '../middleware/validate.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { registerSchema, loginSchema } from '../validators/auth.validator.js';

const router = Router();

// Each request passes through these, left to right:
//         rate limit →  check input            →  controller
router.post('/register', authLimiter, validate(registerSchema), register);
router.post('/login',    authLimiter, validate(loginSchema),    login);
router.post('/logout',   logout);

// Protected: only works with a valid login cookie
router.get('/me', requireAuth, me);

export default router;