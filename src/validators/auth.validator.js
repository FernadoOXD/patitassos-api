import { z } from 'zod';

export const registerSchema = z.object({
  fullName: z.string().trim().min(1, 'El nombre completo es requerido'),
  email: z.string().trim().email('El correo electrónico no es válido').toLowerCase(),
  password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres'),
  phone: z.string().trim().min(1, 'El teléfono es requerido'),
  role: z.enum(['VETERINARIO_REFUGIO', 'DUENO_ADOPTANTE'], {
    errorMap: () => ({ message: 'El rol debe ser VETERINARIO_REFUGIO o DUENO_ADOPTANTE' }),
  }),
});

export const loginSchema = z.object({
  email: z.string().trim().email('El correo electrónico no es válido').toLowerCase(),
  password: z.string().min(1, 'La contraseña es requerida'),
});
