import { Router } from 'express';
import { getProblems, setProblems } from '../store.js';
import {
  getNextReviewDate,
  getStageFromFrequency,
  applyReview,
  parseTags,
} from '../spacedRepetition.js';

export const problemsRouter = Router();

// GET /api/problems -> all problems
problemsRouter.get('/', async (_req, res, next) => {
  try {
    res.json(await getProblems());
  } catch (err) {
    next(err);
  }
});

// POST /api/problems { title, link, tags, frequency } -> created/replaced problem
// (link is the unique id, matching the original app's behaviour.)
problemsRouter.post('/', async (req, res, next) => {
  try {
    const { title, link, tags, frequency } = req.body || {};
    if (!title || !link) {
      return res.status(400).json({ error: 'title and link are required' });
    }

    const newProblem = {
      id: link,
      title,
      link,
      tags: parseTags(tags),
      dateSolved: new Date().toISOString(),
      nextReview: getNextReviewDate(frequency),
      stage: getStageFromFrequency(frequency),
      reviewCount: 0,
    };

    const problems = await getProblems();
    const idx = problems.findIndex((p) => p.id === link);
    if (idx !== -1) problems[idx] = newProblem;
    else problems.push(newProblem);

    await setProblems(problems);
    res.status(201).json(newProblem);
  } catch (err) {
    next(err);
  }
});

// PUT /api/problems/:id { title, link, tags, frequency } -> updated problem
problemsRouter.put('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, link, tags, frequency } = req.body || {};

    const problems = await getProblems();
    const idx = problems.findIndex((p) => p.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Problem not found' });

    problems[idx] = {
      ...problems[idx],
      title,
      link,
      tags: parseTags(tags),
      nextReview: getNextReviewDate(frequency),
      stage: getStageFromFrequency(frequency),
    };

    await setProblems(problems);
    res.json(problems[idx]);
  } catch (err) {
    next(err);
  }
});

// POST /api/problems/:id/review { remembered } -> problem with advanced stage
problemsRouter.post('/:id/review', async (req, res, next) => {
  try {
    const { id } = req.params;
    const remembered = Boolean(req.body?.remembered);

    const problems = await getProblems();
    const idx = problems.findIndex((p) => p.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Problem not found' });

    problems[idx] = applyReview(problems[idx], remembered);
    await setProblems(problems);
    res.json(problems[idx]);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/problems/:id
problemsRouter.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const problems = await getProblems();
    const next_ = problems.filter((p) => p.id !== id);
    if (next_.length === problems.length) {
      return res.status(404).json({ error: 'Problem not found' });
    }
    await setProblems(next_);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

// POST /api/problems/import { problems: [...] } -> merge by link, returns summary
problemsRouter.post('/import', async (req, res, next) => {
  try {
    const incoming = req.body?.problems;
    if (!Array.isArray(incoming)) {
      return res.status(400).json({ error: 'Expected an array of problems' });
    }

    const existing = await getProblems();
    const byLink = new Map();
    existing.forEach((p) => p.link && byLink.set(p.link, p));

    let added = 0;
    incoming.forEach((p) => {
      if (!p.link) return;
      if (!byLink.has(p.link)) added += 1;
      byLink.set(p.link, { ...p, id: p.link });
    });

    const merged = Array.from(byLink.values());
    await setProblems(merged);

    res.json({
      problems: merged,
      summary: {
        added,
        updated: incoming.filter((p) => p.link).length - added,
        total: merged.length,
      },
    });
  } catch (err) {
    next(err);
  }
});
