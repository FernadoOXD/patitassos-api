import { Router } from 'express';
import { create } from '../controllers/medical.controller.js';
import { authenticateJWT } from '../middlewares/authenticateJWT.js';
import { requireRole } from '../middlewares/requireRole.js';
import { uploadAudio } from '../middlewares/uploadMiddleware.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import { createMedicalRecordSchema } from '../validators/medical.validator.js';

const router = Router();

router.post(
  '/',
  authenticateJWT,
  requireRole('VETERINARIO_REFUGIO'),
  uploadAudio.single('voiceNote'),
  validateRequest(createMedicalRecordSchema),
  create
);

export default router;
