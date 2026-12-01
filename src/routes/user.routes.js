import { Router } from 'express';
import { getMe } from '../controllers/auth.controller.js';
import { authenticateJWT } from '../middlewares/authenticateJWT.js';

const router = Router();

router.get('/me', authenticateJWT, getMe);

export default router;
