import type { ClaimCheck, Signal } from '../types';

export interface VerifyRequest {
  text?: string;
  imageBase64?: string;
  imageMimeType?: string;
  sourceUrl?: string;
  language?: string;
  candidateClaims: string[];
}

export interface VerifyResponse {
  aiLikelihood: number;
  truthScore: number;
  confidence: number;
  summary: string;
  claims: ClaimCheck[];
  signals: Signal[];
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly kind: 'offline' | 'timeout' | 'rate_limited' | 'server' | 'bad_request' | 'malformed',
    readonly status?: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/** A verification turn runs several live web searches; 25s was not enough for a real one. */
const TIMEOUT_MS = 90_000;
const MAX_ATTEMPTS = 3;

function isNumber(n: unknown): n is number {
  return typeof n === 'number' && Number.isFinite(n);
}

/** Never trust the wire: a malformed field must degrade to local-only, not crash a screen. */
function parseResponse(data: unknown): VerifyResponse {
  if (typeof data !== 'object' || data === null) throw new ApiError('תשובה לא תקינה מהשרת', 'malformed');
  const d = data as Record<string, unknown>;
  if (!isNumber(d.aiLikelihood) || !isNumber(d.truthScore)) {
    throw new ApiError('תשובה לא תקינה מהשרת', 'malformed');
  }
  const claims = Array.isArray(d.claims)
    ? (d.claims.filter(
        (c) => typeof c === 'object' && c !== null && typeof (c as ClaimCheck).claim === 'string',
      ) as ClaimCheck[])
    : [];
  const signals = Array.isArray(d.signals)
    ? (d.signals.filter(
        (s) => typeof s === 'object' && s !== null && typeof (s as Signal).label === 'string',
      ) as Signal[])
    : [];
  return {
    aiLikelihood: Math.min(100, Math.max(0, d.aiLikelihood)),
    truthScore: Math.min(100, Math.max(0, d.truthScore)),
    confidence: isNumber(d.confidence) ? Math.min(1, Math.max(0, d.confidence)) : 0.6,
    summary: typeof d.summary === 'string' ? d.summary : '',
    claims: claims.map((c) => ({ ...c, sources: Array.isArray(c.sources) ? c.sources : [] })),
    signals,
  };
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function verifyWithServer(
  baseUrl: string,
  body: VerifyRequest,
  externalSignal?: AbortSignal,
): Promise<VerifyResponse> {
  const url = `${baseUrl.replace(/\/+$/, '')}/v1/analyze`;
  let lastError: ApiError = new ApiError('בקשה נכשלה', 'server');

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    const onAbort = () => controller.abort();
    externalSignal?.addEventListener('abort', onAbort);

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(body),
        signal: controller.signal,
      });

      if (res.status === 429) {
        const retryAfter = Number(res.headers.get('retry-after') ?? '2');
        lastError = new ApiError('חרגתם ממכסת הבדיקות. נסו שוב בעוד רגע.', 'rate_limited', 429);
        if (attempt < MAX_ATTEMPTS) {
          await sleep(Math.min(8000, (Number.isFinite(retryAfter) ? retryAfter : 2) * 1000));
          continue;
        }
        throw lastError;
      }
      if (res.status >= 400 && res.status < 500) {
        const detail = await res.text().catch(() => '');
        throw new ApiError(detail.slice(0, 200) || 'הבקשה נדחתה', 'bad_request', res.status);
      }
      if (!res.ok) {
        lastError = new ApiError(`שגיאת שרת (${res.status})`, 'server', res.status);
        if (attempt < MAX_ATTEMPTS) {
          await sleep(500 * 2 ** (attempt - 1));
          continue;
        }
        throw lastError;
      }

      return parseResponse(await res.json());
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.kind === 'bad_request' || err.kind === 'malformed') throw err;
        lastError = err;
      } else if (externalSignal?.aborted) {
        throw new ApiError('הבדיקה בוטלה', 'timeout');
      } else if (err instanceof Error && err.name === 'AbortError') {
        lastError = new ApiError('השרת לא הגיב בזמן', 'timeout');
      } else {
        lastError = new ApiError('אין חיבור לאינטרנט', 'offline');
      }
      if (attempt < MAX_ATTEMPTS && lastError.kind !== 'timeout') {
        await sleep(500 * 2 ** (attempt - 1));
        continue;
      }
      throw lastError;
    } finally {
      clearTimeout(timer);
      externalSignal?.removeEventListener('abort', onAbort);
    }
  }
  throw lastError;
}
