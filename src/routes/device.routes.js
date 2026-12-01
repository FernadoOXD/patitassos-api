import { Router } from 'express';
import { registerDevice, unregisterDevice } from '../controllers/device.controller.js';
import { authenticateJWT } from '../middlewares/authenticateJWT.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import { registerDeviceSchema } from '../validators/device.validator.js';

const router = Router();

router.post('/', authenticateJWT, validateRequest(registerDeviceSchema), registerDevice);
router.delete('/:token', authenticateJWT, unregisterDevice);

export default router;
