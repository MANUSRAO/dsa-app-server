import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Persisted data lives here. On an ephemeral host (e.g. Railway) this MUST point
// at a mounted persistent volume, otherwise db.json is wiped on every deploy and
// restart. Set DATA_DIR=/data (or wherever the volume is mounted) in production.
const dataDir = process.env.DATA_DIR || path.join(__dirname, '..', 'data');

export const config = {
  port: Number(process.env.PORT) || 4000,
  // The single shared password that gates the app. Override via env in production.
  appPassword: process.env.APP_PASSWORD || 'dsa-admin',
  // Sessions live in memory and expire after this many ms (24h).
  sessionTtlMs: 24 * 60 * 60 * 1000,
  // Where problems are persisted on disk (replaces the browser's localStorage).
  dbFile: path.join(dataDir, 'db.json'),
  // Nightly backups are written here as dated JSON files.
  backupDir: path.join(dataDir, 'backups'),
  // Cron schedule for the nightly backup. Default: midnight every day.
  // Set BACKUP_CRON=0 12 * * * for noon instead.
  backupCron: process.env.BACKUP_CRON || '0 0 * * *',
};
