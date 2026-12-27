import { Router } from 'express';
import healthRoutes from './health.routes.js';
import authRoutes from './auth.routes.js';
import roomRoutes from './room.routes.js';
import joinRoutes from './join.routes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/rooms', roomRoutes);  // 🔒 host-only
router.use('/join', joinRoutes);   // 🌍 public (audience)

export default router;