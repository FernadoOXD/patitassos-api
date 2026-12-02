import { Router } from 'express';
import { create, list, updateStatus } from '../controllers/adoption.controller.js';
import { authenticateJWT } from '../middlewares/authenticateJWT.js';
import { requireRole } from '../middlewares/requireRole.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import {
  createAdoptionSchema,
  updateAdoptionStatusSchema,
} from '../validators/adoption.validator.js';

const router = Router();

router.post(
  '/',
  authenticateJWT,
  requireRole('DUENO_ADOPTANTE'),
  validateRequest(createAdoptionSchema),
  create
);

router.get('/', authenticateJWT, list);

router.patch(
  '/:id/status',
  authenticateJWT,
  requireRole('VETERINARIO_REFUGIO'),
  validateRequest(updateAdoptionStatusSchema),
  updateStatus
);

export default router;
