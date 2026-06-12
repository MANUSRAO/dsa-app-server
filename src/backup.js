import fs from 'node:fs/promises';
import path from 'node:path';
import cron from 'node-cron';
import { config } from './config.js';
import { getProblems } from './store.js';

// Write the current problems to a dated JSON file under the backup directory.
// Returns the path written, or null if there was nothing to back up.
export async function runBackup() {
  const problems = await getProblems();
  if (problems.length === 0) {
    console.log('[backup] no problems to back up, skipping');
    return null;
  }

  await fs.mkdir(config.backupDir, { recursive: true });
  // e.g. dsa-backup-2026-06-12.json (one file per day; re-runs overwrite).
  const stamp = new Date().toISOString().split('T')[0];
  const file = path.join(config.backupDir, `dsa-backup-${stamp}.json`);
  await fs.writeFile(file, JSON.stringify(problems, null, 2));
  console.log(`[backup] wrote ${problems.length} problems to ${file}`);
  return file;
}

// Schedule the nightly backup. Validates the cron expression up front so a bad
// override fails loudly at startup rather than silently never running.
export function scheduleBackups() {
  if (!cron.validate(config.backupCron)) {
    console.error(`[backup] invalid BACKUP_CRON "${config.backupCron}", backups disabled`);
    return;
  }
  cron.schedule(config.backupCron, () => {
    runBackup().catch((err) => console.error('[backup] failed:', err));
  });
  console.log(`[backup] scheduled with cron "${config.backupCron}"`);
}
