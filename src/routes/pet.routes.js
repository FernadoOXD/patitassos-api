import { Router } from 'express';
import { create, list } from '../controllers/pet.controller.js';
import { authenticateJWT } from '../middlewares/authenticateJWT.js';
import { uploadPhoto } from '../middlewares/uploadMiddleware.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import { createPetSchema } from '../validators/pet.validator.js';

const router = Router();

router.post(
  '/',
  authenticateJWT,
  uploadPhoto.single('photo'),
  validateRequest(createPetSchema),
  create
);
router.get('/', authenticateJWT, list);

export default router;
