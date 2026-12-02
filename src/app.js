import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yamljs';
import { AppError, errorHandler } from './middlewares/errorHandler.js';
import adoptionRoutes from './routes/adoption.routes.js';
import authRoutes from './routes/auth.routes.js';
import contactRoutes from './routes/contact.routes.js';
import deviceRoutes from './routes/device.routes.js';
import medicalRoutes from './routes/medical.routes.js';
import petRoutes from './routes/pet.routes.js';
import radarRoutes from './routes/radar.routes.js';
import userRoutes from './routes/user.routes.js';

const swaggerDocument = YAML.load(fileURLToPath(new URL('../docs/swagger.yaml', import.meta.url)));

const app = express();

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json());

app.get('/api/v1/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/devices', deviceRoutes);
app.use('/api/v1/contact', contactRoutes);
app.use('/api/v1/pets', petRoutes);
app.use('/api/v1/adoptions', adoptionRoutes);
app.use('/api/v1/medical-records', medicalRoutes);
app.use('/api/v1/lost-alerts', radarRoutes);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.use((req, _res, next) => {
  next(new AppError(404, 'NOT_FOUND', `Ruta no encontrada: ${req.method} ${req.originalUrl}`));
});

app.use(errorHandler);

export default app;
