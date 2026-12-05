import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yaml';

import { checkDbHealth } from './db/index.js';
import linksRoutes from './routes/linksRoutes.js';
import { redirectToOriginalUrl } from './controllers/linksController.js';
import { errorHandler } from './middleware/errorHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Читаємо openapi.yaml з кореня проєкту як єдине джерело правди
const openApiPath = path.join(__dirname, '..', 'openapi.yaml');
const openApiFile = fs.readFileSync(openApiPath, 'utf8');
const swaggerDocument = YAML.parse(openApiFile);

const app = express();

// Middleware для парсингу JSON
app.use(express.json());

// Інтерактивна документація Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Перевірка стану сервісу та БД
app.get('/health', async (req, res) => {
  const dbOk = await checkDbHealth();
  if (!dbOk) {
    return res.status(503).json({ status: 'error', database: 'disconnected' });
  }
  return res.status(200).json({ status: 'ok', database: 'connected' });
});

// Маршрути CRUD API
app.use('/api/links', linksRoutes);

// Маршрут перенаправлення (реєструється останнім, щоб не перехоплювати /api-docs, /health, /api/...)
app.get('/:code', redirectToOriginalUrl);

// Централізована обробка помилок
app.use(errorHandler);

export default app;
