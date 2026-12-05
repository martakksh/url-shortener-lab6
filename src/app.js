import express from 'express';
import { checkDbHealth } from './db/index.js';

const app = express();
app.use(express.json());

app.get('/health', async (req, res) => {
  const dbOk = await checkDbHealth();
  if (!dbOk) {
    return res.status(503).json({
      status: 'error',
      database: 'disconnected',
    });
  }
  res.status(200).json({
    status: 'ok',
    database: 'connected',
  });
});

export default app;
