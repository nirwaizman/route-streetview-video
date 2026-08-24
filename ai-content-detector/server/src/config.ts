export interface Config {
  port: number;
  apiKey: string;
  allowedOrigins: string[];
  rateLimitPerMinute: number;
}

function intFromEnv(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw) return fallback;
  const n = Number.parseInt(raw, 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

export function loadConfig(): Config {
  const apiKey = process.env.ANTHROPIC_API_KEY?.trim();
  if (!apiKey) {
    // Fail loudly at boot rather than on the first user request.
    throw new Error('ANTHROPIC_API_KEY is not set. Copy .env.example and fill it in.');
  }
  return {
    port: intFromEnv('PORT', 8787),
    apiKey,
    allowedOrigins: (process.env.ALLOWED_ORIGINS ?? '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    rateLimitPerMinute: intFromEnv('RATE_LIMIT_PER_MINUTE', 12),
  };
}
