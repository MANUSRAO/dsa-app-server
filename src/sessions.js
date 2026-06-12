import crypto from 'node:crypto';
import { config } from './config.js';

// In-memory session store. A successful login mints a random opaque token;
// the client sends it back as a Bearer token and we validate it here.
const sessions = new Map(); // token -> expiresAt (ms)

export function createSession() {
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, Date.now() + config.sessionTtlMs);
  return token;
}

export function isValidSession(token) {
  if (!token) return false;
  const expiresAt = sessions.get(token);
  if (!expiresAt) return false;
  if (Date.now() > expiresAt) {
    sessions.delete(token);
    return false;
  }
  return true;
}

export function destroySession(token) {
  sessions.delete(token);
}
