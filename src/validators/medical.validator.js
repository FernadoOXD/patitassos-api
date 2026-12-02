import { z } from 'zod';

const emptyToUndefined = (value) => (value === '' || value === null ? undefined : value);

export const createMedicalRecordSchema = z.object({
  petId: z.string().uuid('El petId debe ser un UUID válido'),
  recordType: z.enum(['VACUNA', 'CONSULTA', 'DESPARASITACION'], {
    errorMap: () => ({ message: 'El tipo de registro debe ser VACUNA, CONSULTA o DESPARASITACION' }),
  }),
  title: z.string().trim().min(2, 'El título debe tener al menos 2 caracteres'),
  diagnosis: z.string().trim().min(3, 'El diagnóstico debe tener al menos 3 caracteres'),
  voiceDurationSec: z.preprocess(
    emptyToUndefined,
    z.coerce
      .number()
      .int('La duración debe ser un número entero')
      .min(1, 'La duración mínima es de 1 segundo')
      .max(30, 'La nota de voz excede la duración máxima permitida de 30 segundos')
      .optional()
  ),
  nextDoseDate: z.preprocess(
    emptyToUndefined,
    z.string().datetime('La fecha de próxima dosis debe ser una fecha ISO válida').optional()
  ),
});
