import fs from 'node:fs/promises';
import path from 'node:path';
import { config } from './config.js';

// Tiny file-backed store that replaces the browser's localStorage.
// All reads/writes go through here so persistence stays in one place.

let cache = null;

async function ensureLoaded() {
  if (cache) return cache;
  try {
    const raw = await fs.readFile(config.dbFile, 'utf-8');
    const parsed = JSON.parse(raw);
    cache = Array.isArray(parsed.problems) ? parsed.problems : [];
  } catch {
    // First run (or unreadable file): start empty.
    cache = [];
  }
  return cache;
}

async function persist() {
  await fs.mkdir(path.dirname(config.dbFile), { recursive: true });
  await fs.writeFile(config.dbFile, JSON.stringify({ problems: cache }, null, 2));
}

export async function getProblems() {
  return [...(await ensureLoaded())];
}

export async function setProblems(problems) {
  await ensureLoaded();
  cache = problems;
  await persist();
  return [...cache];
}
