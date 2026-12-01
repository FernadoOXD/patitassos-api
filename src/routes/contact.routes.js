import { Router } from 'express';
import { sendContactMessage } from '../controllers/contact.controller.js';
import { authenticateJWT } from '../middlewares/authenticateJWT.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import { contactSchema } from '../validators/contact.validator.js';

const router = Router();

router.post('/', authenticateJWT, validateRequest(contactSchema), sendContactMessage);

export default router;
