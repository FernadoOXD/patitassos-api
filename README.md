# PatitasSOS API

Backend RESTful para la plataforma **PatitasSOS**, orientado a la gestión de adopciones responsables, cartilla médica veterinaria con notas de voz, radar comunitario de mascotas extraviadas, avistamientos y notificaciones push en tiempo real.

## Stack Tecnológico

- **Runtime & Framework:** Node.js (ES Modules) + Express
- **ORM & Base de Datos:** Prisma ORM v6 + PostgreSQL (Supabase)
- **Validación & Seguridad:** Zod, JWT (`jsonwebtoken`), `bcryptjs`, `helmet`, `cors`
- **Almacenamiento Multimedia:** Cloudinary + Multer (fotografías y notas de voz)
- **Notificaciones Push:** Firebase Admin SDK (FCM)
- **Documentación:** OpenAPI 3.0.3 + Swagger UI (`swagger-ui-express`, `yamljs`)

## Producción y Documentación Interactiva

- **URL de Producción (HTTPS):** [https://patitassos-api.onrender.com](https://patitassos-api.onrender.com)
- **Documentación Swagger UI:** [https://patitassos-api.onrender.com/api-docs](https://patitassos-api.onrender.com/api-docs)

## Requisitos Previos

- Node.js >= 20
- Instancia de PostgreSQL (local o Supabase)
- Cuenta de Cloudinary
- Proyecto de Firebase con Admin SDK habilitado

## Instalación y Ejecución Local

1. Clonar el repositorio:
   ```bash
   git clone <URL_DEL_REPOSITORIO>
   cd patitassos-api
   ```

2. Instalar dependencias:
   ```bash
   npm install
   ```

3. Configurar variables de entorno tomando como base `.env.example`:
   ```bash
   cp .env.example .env
   ```
   Completa los valores de `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET`, `CLOUDINARY_*` y `FIREBASE_*`.

4. Ejecutar migraciones de Prisma y generar el cliente:
   ```bash
   npx prisma migrate dev
   ```

5. Iniciar el servidor en modo desarrollo:
   ```bash
   npm run dev
   ```
   El servidor quedará disponible en `http://localhost:3000` y Swagger UI en `http://localhost:3000/api-docs`.

## Roles del Sistema

| Rol | Descripción | Permisos principales |
| --- | --- | --- |
| `VETERINARIO_REFUGIO` | Veterinario o representante de refugio | Publicar mascotas en adopción (`DISPONIBLE_ADOPCION`), dictaminar solicitudes de adopción (`APROBADA` / `RECHAZADA`), registrar entradas en cartilla médica y notas de voz, además de reportar extravíos y avistamientos. |
| `DUENO_ADOPTANTE` | Dueño de mascota o adoptante | Registrar mascotas propias (`CON_DUENO`), enviar solicitudes de adopción, consultar cartillas médicas, reportar extravíos de sus mascotas y registrar avistamientos. |

## Endpoints Principales

| Método | Ruta | Descripción | Roles |
| --- | --- | --- | --- |
| `GET` | `/api/v1/health` | Estado del servidor | Público |
| `POST` | `/api/v1/auth/register` | Registro de usuario | Público |
| `POST` | `/api/v1/auth/login` | Inicio de sesión (JWT) | Público |
| `GET` | `/api/v1/users/me` | Perfil del usuario autenticado | Ambos |
| `POST` | `/api/v1/devices` | Registrar token FCM | Ambos |
| `DELETE` | `/api/v1/devices/:token` | Desvincular token FCM | Ambos |
| `POST` | `/api/v1/contact` | Enviar ticket de soporte | Ambos |
| `POST` | `/api/v1/pets` | Registrar mascota (`multipart/form-data`) | Ambos (`DISPONIBLE_ADOPCION` solo `VETERINARIO_REFUGIO`) |
| `GET` | `/api/v1/pets` | Listar mascotas (`?status=`, `?mine=true`) | Ambos |
| `POST` | `/api/v1/adoptions` | Crear solicitud de adopción | `DUENO_ADOPTANTE` |
| `GET` | `/api/v1/adoptions` | Listar solicitudes según rol | Ambos |
| `PATCH` | `/api/v1/adoptions/:id/status` | Aprobar o rechazar solicitud | `VETERINARIO_REFUGIO` |
| `POST` | `/api/v1/medical-records` | Crear registro médico y nota de voz | `VETERINARIO_REFUGIO` |
| `GET` | `/api/v1/pets/:petId/medical-records` | Consultar cartilla médica | Ambos |
| `POST` | `/api/v1/lost-alerts` | Reportar extravío de mascota | Ambos (dueño) |
| `GET` | `/api/v1/lost-alerts` | Listar alertas (`?status=ACTIVA`) | Ambos |
| `POST` | `/api/v1/lost-alerts/:id/sightings` | Reportar avistamiento con foto | Ambos |
| `GET` | `/api/v1/lost-alerts/:id/sightings` | Listar avistamientos de una alerta | Ambos |
| `PATCH` | `/api/v1/lost-alerts/:id/resolve` | Marcar alerta como resuelta | Ambos (propietario/reportero) |
