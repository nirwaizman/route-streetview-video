// Must run before anything reads process.env — Node does not load .env itself.
import 'dotenv/config';

import Anthropic from '@anthropic-ai/sdk';
import cors from 'cors';
import express from 'express';

import { generatePlan, type Locale, PlanRefusedError } from './plan.js';
import { RateLimiter } from './rateLimit.js';

const PORT = Number(process.env.PORT ?? 8787);
const MAX_GOAL_LENGTH = 300;
const MIN_GOAL_LENGTH = 6;
// 'low' keeps a plan under about a minute, which is as long as anyone will
// watch a spinner. Raise it for richer plans if you can afford the wait.
const EFFORT = (process.env.PLAN_EFFORT ?? 'low') as
  | 'low'
  | 'medium'
  | 'high'
  | 'xhigh'
  | 'max';

if (!process.env.ANTHROPIC_API_KEY) {
  console.error(
    'ANTHROPIC_API_KEY is not set. Copy .env.example to .env and add your key, or export it.'
  );
  process.exit(1);
}

// Resolves ANTHROPIC_API_KEY from the environment; the key never leaves this process.
const anthropic = new Anthropic();

const limiter = new RateLimiter(
  Number(process.env.RATE_LIMIT_MAX ?? 10),
  Number(process.env.RATE_LIMIT_WINDOW_MS ?? 60 * 60 * 1000)
);

const app = express();
// Render, Railway and Fly all sit behind a proxy; without this every request
// looks like it came from the same address and shares one rate-limit bucket.
app.set('trust proxy', true);
app.use(express.json({ limit: '16kb' }));

const allowedOrigin = process.env.ALLOWED_ORIGIN;
app.use(cors(allowedOrigin ? { origin: allowedOrigin.split(',') } : {}));

app.get('/health', (_req, res) => {
  res.json({ ok: true, model: 'claude-opus-5', effort: EFFORT });
});

app.post('/api/plan', async (req, res) => {
  const goal = typeof req.body?.goal === 'string' ? req.body.goal.trim() : '';
  const locale: Locale = req.body?.locale === 'he' ? 'he' : 'en';

  if (goal.length < MIN_GOAL_LENGTH) {
    return res.status(400).json({ error: 'goal_too_short' });
  }
  if (goal.length > MAX_GOAL_LENGTH) {
    return res.status(400).json({ error: 'goal_too_long', maxLength: MAX_GOAL_LENGTH });
  }

  const { allowed, retryAfterSeconds } = limiter.check(req.ip ?? 'unknown');
  if (!allowed) {
    res.setHeader('Retry-After', String(retryAfterSeconds));
    return res.status(429).json({ error: 'rate_limited', retryAfterSeconds });
  }

  try {
    const plan = await generatePlan(anthropic, goal, locale, EFFORT);
    return res.json({ source: 'ai', goal, ...plan });
  } catch (error) {
    // The client falls back to its built-in offline plan on any failure here,
    // so the status code matters more than the body.
    if (error instanceof PlanRefusedError) {
      console.warn('Plan refused:', error.message);
      return res.status(422).json({ error: 'refused' });
    }
    if (error instanceof Anthropic.RateLimitError) {
      console.warn('Upstream rate limit');
      return res.status(429).json({ error: 'upstream_rate_limited' });
    }
    if (error instanceof Anthropic.AuthenticationError) {
      console.error('Anthropic rejected the API key');
      return res.status(500).json({ error: 'server_misconfigured' });
    }
    if (error instanceof Anthropic.APIError) {
      console.error(`Anthropic API error ${error.status}:`, error.message);
      return res.status(502).json({ error: 'upstream_error' });
    }
    console.error('Plan generation failed:', error);
    return res.status(500).json({ error: 'internal_error' });
  }
});

app.listen(PORT, () => {
  console.log(`PromptLib plan server listening on :${PORT} (effort: ${EFFORT})`);
});
