import express from 'express';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import swaggerUi from 'swagger-ui-express';
import { corsMiddleware } from './src/config/cors.js';
import { swaggerSpec } from './src/config/swagger.js';
import { env } from './src/config/env.js';
import { apiLimiter } from './src/middlewares/rateLimiter.js';
import { applySecurityMiddleware } from './src/middlewares/security.js';
import { requestLogger } from './src/middlewares/requestLogger.js';
import { errorHandler } from './src/middlewares/errorHandler.js';
import { notFound } from './src/middlewares/notFound.js';
import apiRoutes from './src/routes/index.js';

const app = express();

app.set('trust proxy', 1);

app.use(corsMiddleware);
app.use(compression());
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(cookieParser());
applySecurityMiddleware(app);
app.use(requestLogger);
app.use(apiLimiter);

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use(env.API_PREFIX, apiRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
