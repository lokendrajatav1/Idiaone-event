import { Router } from 'express';
import mongoose from 'mongoose';
import { sendSuccess } from '../utils/apiResponse';
import adminRoutes from './admin.routes';
import authRoutes from './auth.routes';
import awardRoutes from './award.routes';
import nominationRoutes from './nomination.routes';

const router = Router();

router.get('/health', (_req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  sendSuccess(res, dbReady ? 200 : 503, 'OCAI Awards 2026 API health status', {
    status: dbReady ? 'ok' : 'degraded',
    database: dbReady ? 'connected' : 'disconnected',
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/awards', awardRoutes);
router.use('/nominations', nominationRoutes);
router.use('/admin', adminRoutes);

export default router;
