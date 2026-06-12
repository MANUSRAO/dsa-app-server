import { Router } from 'express';
import { config } from '../config.js';
import { createSession, destroySession } from '../sessions.js';
import { getTokenFromRequest, requireAuth } from '../middleware/auth.js';

export const authRouter = Router();

// POST /api/auth/login { password } -> { token }
authRouter.post('/login', (req, res) => {
  const { password } = req.body || {};
  if (typeof password !== 'string' || password.length === 0) {
    return res.status(400).json({ error: 'Password is required' });
  }
  if (password !== config.appPassword) {
    return res.status(401).json({ error: 'Incorrect password' });
  }
  const token = createSession();
  res.json({ token });
});

// GET /api/auth/session -> 200 if the bearer token is valid, else 401
authRouter.get('/session', requireAuth, (_req, res) => {
  res.json({ authenticated: true });
});

// POST /api/auth/logout -> clears the current session
authRouter.post('/logout', (req, res) => {
  const token = getTokenFromRequest(req);
  if (token) destroySession(token);
  res.json({ ok: true });
});
