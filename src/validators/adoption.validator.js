import { z } from 'zod';

export const createAdoptionSchema = z.object({
  petId: z.string().uuid('El petId debe ser un UUID válido'),
  housingType: z.string().trim().min(2, 'El tipo de vivienda debe tener al menos 2 caracteres'),
  motivation: z.string().trim().min(5, 'La motivación debe tener al menos 5 caracteres'),
});

export const updateAdoptionStatusSchema = z.object({
  status: z.enum(['APROBADA', 'RECHAZADA'], {
    errorMap: () => ({ message: 'El estado debe ser APROBADA o RECHAZADA' }),
  }),
  reviewerNotes: z.string().optional(),
});
