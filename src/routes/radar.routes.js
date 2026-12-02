import { Router } from 'express';
import {
  addSighting,
  createAlert,
  getSightings,
  listAlerts,
  resolveAlert,
} from '../controllers/radar.controller.js';
import { authenticateJWT } from '../middlewares/authenticateJWT.js';
import { uploadPhoto } from '../middlewares/uploadMiddleware.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import { createLostAlertSchema, createSightingSchema } from '../validators/radar.validator.js';

const router = Router();

router.post('/', authenticateJWT, validateRequest(createLostAlertSchema), createAlert);
router.get('/', authenticateJWT, listAlerts);
router.post(
  '/:id/sightings',
  authenticateJWT,
  uploadPhoto.single('photo'),
  validateRequest(createSightingSchema),
  addSighting
);
router.get('/:id/sightings', authenticateJWT, getSightings);
router.patch('/:id/resolve', authenticateJWT, resolveAlert);

export default router;
