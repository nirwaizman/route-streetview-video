import fs from 'node:fs';
import path from 'node:path';

// The README tells users to copy .env.example to .env, but nothing loaded
// that file: the server only ever read process.env, so a correctly filled
// .env still failed the boot check. Parse it here without a dotenv
// dependency; real environment variables always win over file values.
function loadDotEnv(): void {
  const envPath = path.join(process.cwd(), '.env');
  let raw: string;
  try {
    raw = fs.readFileSync(envPath, 'utf8');
  } catch {
    return; // no .env is fine when variables come from the environment
  }
  for (const line of raw.split(/\r?\n/)) {
    const m = /^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/.exec(line);
    if (!m || line.trimStart().startsWith('#')) continue;
    const key = m[1]!;
    let value = m[2]!;
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) process.env[key] = value;
  }
}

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
  loadDotEnv();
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
