import { z } from 'zod';

export const contactSchema = z.object({
  subject: z.string().trim().min(1, 'El asunto es requerido'),
  message: z.string().trim().min(1, 'El mensaje es requerido'),
  contactChannel: z.string().trim().min(1, 'El canal de contacto es requerido'),
});
