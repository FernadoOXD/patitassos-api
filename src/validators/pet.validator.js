import { z } from 'zod';

export const createPetSchema = z.object({
  name: z.string().trim().min(1, 'El nombre de la mascota es requerido'),
  species: z.enum(['PERRO', 'GATO', 'OTRO'], {
    errorMap: () => ({ message: 'La especie debe ser PERRO, GATO u OTRO' }),
  }),
  breed: z.string().trim().min(1, 'La raza es requerida'),
  ageMonths: z.coerce
    .number()
    .int('La edad debe ser un número entero')
    .nonnegative('La edad no puede ser negativa'),
  description: z.string().trim().min(1, 'La descripción es requerida'),
  status: z
    .enum(['DISPONIBLE_ADOPCION', 'CON_DUENO'], {
      errorMap: () => ({ message: 'El estado debe ser DISPONIBLE_ADOPCION o CON_DUENO' }),
    })
    .default('CON_DUENO'),
});

export const listPetsQuerySchema = z.object({
  status: z.enum(['DISPONIBLE_ADOPCION', 'CON_DUENO', 'EXTRAVIADA']).optional(),
  mine: z.enum(['true', 'false']).optional(),
});
