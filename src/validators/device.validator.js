import { z } from 'zod';

export const registerDeviceSchema = z.object({
  fcmToken: z.string().trim().min(1, 'El token FCM es requerido'),
});
