import express from 'express';
import { executeTask, getStatus } from '../controllers/automationController.js';
import authMiddleware from '../middleware/auth-middleware.js';
const router = express.Router();

router.post('/execute',authMiddleware, executeTask);
router.get('/status', authMiddleware, getStatus);

export default router;