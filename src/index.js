import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import { authRouter } from './routes/auth.js';
import { problemsRouter } from './routes/problems.js';
import { requireAuth } from './middleware/auth.js';
import { scheduleBackups } from './backup.js';

const app = express();

app.use(cors());
app.use(express.json({ limit: '5mb' }));

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

app.use('/api/auth', authRouter);
// Everything under /api/problems requires a valid session.
app.use('/api/problems', requireAuth, problemsRouter);

// Centralised error handler.
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(config.port, () => {
  console.log(`DSA API listening on http://localhost:${config.port}`);
  scheduleBackups();
});
