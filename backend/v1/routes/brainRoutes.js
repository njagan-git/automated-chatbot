import express from 'express';
import {taskFinder} from '../controllers/taskFinder.js';
import authMiddleware from '../middleware/auth-middleware.js';
const router = express.Router();

router.post('/process', authMiddleware, taskFinder);
export default router;