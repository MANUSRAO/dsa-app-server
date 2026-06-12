// Spaced-repetition rules. This is the authoritative copy: the server owns
// how stages advance and when the next review is due.

export const STAGES = {
  NEW: { name: 'New', days: 1, next: '1D' },
  '1D': { name: '1 Day', days: 3, next: '3D' },
  '3D': { name: '3 Days', days: 7, next: '1W' },
  '1W': { name: '1 Week', days: 14, next: '2W' },
  '2W': { name: '2 Weeks', days: 30, next: '1M' },
  '1M': { name: '1 Month', days: null, next: 'MASTERED' },
  MASTERED: { name: 'Mastered', days: null, next: null },
};

const DAY_MS = 24 * 60 * 60 * 1000;

export function getNextReviewDate(frequency) {
  const now = Date.now();
  switch (frequency) {
    case 'today':
      return new Date(now).toISOString();
    case 'tomorrow':
      return new Date(now + DAY_MS).toISOString();
    case 'three-days':
      return new Date(now + 3 * DAY_MS).toISOString();
    case 'one-week':
      return new Date(now + 7 * DAY_MS).toISOString();
    case 'two-weeks':
      return new Date(now + 14 * DAY_MS).toISOString();
    case 'one-month':
      return new Date(now + 30 * DAY_MS).toISOString();
    default:
      return new Date(now + DAY_MS).toISOString();
  }
}

export function getStageFromFrequency(frequency) {
  switch (frequency) {
    case 'today':
    case 'tomorrow':
      return 'NEW';
    case 'three-days':
      return '3D';
    case 'one-week':
      return '1W';
    case 'two-weeks':
      return '2W';
    case 'one-month':
      return '1M';
    default:
      return 'NEW';
  }
}

// Advance (or reset) a problem after a review.
export function applyReview(problem, remembered) {
  let newStage;
  if (remembered) {
    newStage = STAGES[problem.stage]?.next || 'MASTERED';
  } else {
    newStage = '1D';
  }
  const daysToAdd = STAGES[newStage].days;
  return {
    ...problem,
    stage: newStage,
    nextReview: daysToAdd
      ? new Date(Date.now() + daysToAdd * DAY_MS).toISOString()
      : null,
    reviewCount: (problem.reviewCount || 0) + 1,
    lastReviewed: new Date().toISOString(),
  };
}

export function parseTags(tags) {
  if (Array.isArray(tags)) return tags.map((t) => String(t).trim()).filter(Boolean);
  return String(tags || '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);
}
