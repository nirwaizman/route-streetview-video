import express from 'express';
import cors from 'cors';
import { loadConfig } from './config.js';
import { analyzeRequestSchema, MAX_IMAGE_B64 } from './schema.js';
import { analyzeWithClaude, AnalysisFailure, createClient, type CredibilityReport } from './claude.js';
import { contentKey, TtlCache } from './cache.js';
import { rateLimiter } from './rateLimit.js';

const config = loadConfig();
const client = createClient(config.apiKey);
const cache = new TtlCache<CredibilityReport>();

const app = express();
app.set('trust proxy', 1); // required for a correct req.ip behind a proxy / CDN
app.use(
  cors({
    origin: config.allowedOrigins.length > 0 ? config.allowedOrigins : true,
    methods: ['POST', 'GET'],
  }),
);
// Base64 images dominate the payload; the ceiling is generous but finite.
const bodyLimitMb = Math.ceil((MAX_IMAGE_B64 * 1.4) / 1_000_000);
app.use(express.json({ limit: String(bodyLimitMb) + 'mb' }));

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

app.post('/v1/analyze', rateLimiter(config.rateLimitPerMinute), async (req, res) => {
  const parsed = analyzeRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'invalid_request', detail: parsed.error.issues[0]?.message ?? 'bad body' });
    return;
  }
  const body = parsed.data;

  if (body.imageBase64 && !body.imageMimeType) {
    res.status(400).json({ error: 'invalid_request', detail: 'imageMimeType is required with imageBase64' });
    return;
  }

  const key = contentKey([body.text, body.imageBase64?.slice(0, 4096), body.sourceUrl]);
  const cached = cache.get(key);
  if (cached) {
    res.setHeader('X-Cache', 'HIT');
    res.json(cached);
    return;
  }

  const startedAt = Date.now();
  try {
    console.log('[analyze] start');
    const report = await analyzeWithClaude(client, body);
    console.log('[analyze] done in ' + Math.round((Date.now() - startedAt) / 1000) + 's');
    cache.set(key, report);
    res.setHeader('X-Cache', 'MISS');
    res.json(report);
  } catch (err) {
    if (err instanceof AnalysisFailure) {
      console.error('[analyze] ' + err.status + ' ' + err.message);
      res.status(err.status).json({ error: 'analysis_failed', detail: err.message });
      return;
    }
    console.error('[analyze] unexpected', err);
    res.status(500).json({ error: 'internal_error' });
  }
});

// Express error middleware: catches malformed JSON and oversized payloads.
app.use((err: unknown, _req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (res.headersSent) {
    next(err);
    return;
  }
  const status = typeof (err as { status?: number }).status === 'number' ? (err as { status: number }).status : 400;
  res.status(status === 413 ? 413 : 400).json({ error: status === 413 ? 'payload_too_large' : 'malformed_json' });
});

const server = app.listen(config.port, () => {
  console.log('TruthLens server listening on port ' + config.port);
});

for (const signal of ['SIGTERM', 'SIGINT'] as const) {
  process.on(signal, () => {
    server.close(() => process.exit(0));
  });
}
