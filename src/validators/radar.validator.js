import { z } from 'zod';

export const createLostAlertSchema = z.object({
  petId: z.string().uuid('El petId debe ser un UUID válido'),
  latitude: z.number().min(-90, 'Latitud mínima -90').max(90, 'Latitud máxima 90'),
  longitude: z.number().min(-180, 'Longitud mínima -180').max(180, 'Longitud máxima 180'),
  lastSeenReference: z.string().trim().min(3, 'La referencia debe tener al menos 3 caracteres'),
});

export const listLostAlertsQuerySchema = z.object({
  status: z.enum(['ACTIVA', 'RESUELTA']).default('ACTIVA'),
});

export const createSightingSchema = z.object({
  latitude: z.coerce.number().min(-90, 'Latitud mínima -90').max(90, 'Latitud máxima 90'),
  longitude: z.coerce.number().min(-180, 'Longitud mínima -180').max(180, 'Longitud máxima 180'),
  notes: z.string().trim().min(3, 'Las notas deben tener al menos 3 caracteres'),
});
