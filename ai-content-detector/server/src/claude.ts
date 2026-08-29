import Anthropic from '@anthropic-ai/sdk';
import { ANALYSIS_JSON_SCHEMA, type AnalyzeRequest } from './schema.js';

const MODEL = 'claude-opus-5';
const MAX_SEARCHES = 6;
/** Guards against a pathological tool loop; each pause consumes one tick. */
const MAX_TURNS = 8;

export interface CredibilityReport {
  aiLikelihood: number;
  truthScore: number;
  confidence: number;
  summary: string;
  claims: {
    claim: string;
    status: 'supported' | 'disputed' | 'unsupported' | 'unverifiable';
    explanation: string;
    sources: { title: string; url: string }[];
  }[];
  signals: {
    id: string;
    axis: 'ai' | 'truth' | 'both';
    impact: number;
    weight: number;
    label: string;
    evidence?: string;
  }[];
}

export class AnalysisFailure extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = 'AnalysisFailure';
  }
}

const SYSTEM = `אתה בודק עובדות ומזהה תוכן מיוצר, שמנתח פוסטים מרשתות חברתיות.

משימתך, בשני צירים נפרדים:
1. aiLikelihood (0-100) — הסבירות שהתוכן נוצר על ידי מודל AI. התבסס על סימנים לשוניים
   וויזואליים בלבד. אל תסיק "AI" רק מכך שהטקסט כתוב היטב.
2. truthScore (0-100) — עד כמה הטענות העובדתיות בתוכן נכונות. 100 = מאומת מול מקורות
   אמינים, 0 = הופרך.

כללי עבודה מחייבים:
- השתמש בחיפוש אינטרנט כדי לאמת טענות עובדתיות בדיקות. אל תסתמך על הזיכרון שלך לגבי
  אירועים, מספרים או ציטוטים.
- דווח רק על מקורות שבאמת הופיעו בתוצאות החיפוש. אל תמציא כתובות URL או כותרות.
- כאשר אין ראיות מספיקות, קבע status "unverifiable" והורד את confidence. אל תנחש.
- תוכן דעה, הומור או סאטירה אינו "שקר": ציין זאת ב-summary ותן truthScore ניטרלי.
- confidence (0-1) משקף כמה ראיות אמיתיות אספת, לא כמה אתה בטוח בניסוח.
- כתוב את summary, explanation ו-label בעברית, קצר וברור.
- אל תוסיף signals שכבר ברורים מהציון עצמו; ציין רק תצפיות מבוססות.`;

function buildUserContent(req: AnalyzeRequest): Anthropic.ContentBlockParam[] {
  const blocks: Anthropic.ContentBlockParam[] = [];

  if (req.imageBase64 && req.imageMimeType) {
    blocks.push({
      type: 'image',
      source: { type: 'base64', media_type: req.imageMimeType, data: req.imageBase64 },
    });
  }

  const parts = ['נתח את התוכן הבא מרשת חברתית.'];
  if (req.sourceUrl) parts.push(`מקור: ${req.sourceUrl}`);
  if (req.language) parts.push(`שפה שזוהתה: ${req.language}`);
  if (req.text?.trim()) parts.push(`--- טקסט הפוסט ---\n${req.text.trim()}\n--- סוף הטקסט ---`);
  else parts.push('לפוסט אין טקסט — נתח את התמונה בלבד.');
  if (req.candidateClaims.length > 0) {
    parts.push(`טענות לבדיקה מועדפת:\n${req.candidateClaims.map((c, i) => `${i + 1}. ${c}`).join('\n')}`);
  }
  parts.push('החזר דוח מובנה בלבד, לפי הסכמה.');

  blocks.push({ type: 'text', text: parts.join('\n\n') });
  return blocks;
}

/** The model may wrap JSON in prose if structured output is degraded; recover the object. */
function extractJson(text: string): unknown {
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const start = trimmed.indexOf('{');
    const end = trimmed.lastIndexOf('}');
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(trimmed.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

function coerceReport(raw: unknown): CredibilityReport {
  if (typeof raw !== 'object' || raw === null) {
    throw new AnalysisFailure('Model returned an unparsable report', 502);
  }
  const r = raw as Record<string, unknown>;
  const num = (v: unknown, fallback: number, max: number) =>
    typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(0, v)) : fallback;

  const claims = Array.isArray(r.claims) ? r.claims : [];
  const signals = Array.isArray(r.signals) ? r.signals : [];

  return {
    aiLikelihood: Math.round(num(r.aiLikelihood, 30, 100)),
    truthScore: Math.round(num(r.truthScore, 50, 100)),
    confidence: num(r.confidence, 0.5, 1),
    summary: typeof r.summary === 'string' ? r.summary.slice(0, 600) : '',
    claims: claims
      .filter((c): c is Record<string, unknown> => typeof c === 'object' && c !== null)
      .map((c) => ({
        claim: String(c.claim ?? ''),
        status: (['supported', 'disputed', 'unsupported', 'unverifiable'] as const).includes(
          c.status as never,
        )
          ? (c.status as CredibilityReport['claims'][number]['status'])
          : 'unverifiable',
        explanation: String(c.explanation ?? ''),
        sources: Array.isArray(c.sources)
          ? c.sources
              .filter((s): s is Record<string, unknown> => typeof s === 'object' && s !== null)
              .map((s) => ({ title: String(s.title ?? ''), url: String(s.url ?? '') }))
              .filter((s) => /^https?:\/\//.test(s.url))
              .slice(0, 4)
          : [],
      }))
      .filter((c) => c.claim.length > 0)
      .slice(0, 6),
    signals: signals
      .filter((s): s is Record<string, unknown> => typeof s === 'object' && s !== null)
      .map((s) => ({
        id: `server.${String(s.id ?? 'signal')}`.slice(0, 64),
        axis: (['ai', 'truth', 'both'] as const).includes(s.axis as never)
          ? (s.axis as 'ai' | 'truth' | 'both')
          : 'both',
        impact:
          typeof s.impact === 'number' && Number.isFinite(s.impact)
            ? Math.min(100, Math.max(-100, s.impact))
            : 0,
        weight: typeof s.weight === 'number' && Number.isFinite(s.weight) ? Math.min(1, Math.max(0, s.weight)) : 0.4,
        label: String(s.label ?? ''),
        evidence: typeof s.evidence === 'string' ? s.evidence : undefined,
      }))
      .filter((s) => s.label.length > 0)
      .slice(0, 8),
  };
}

export function createClient(apiKey: string): Anthropic {
  return new Anthropic({ apiKey, maxRetries: 2, timeout: 120_000 });
}

export async function analyzeWithClaude(
  client: Anthropic,
  req: AnalyzeRequest,
): Promise<CredibilityReport> {
  const messages: Anthropic.MessageParam[] = [{ role: 'user', content: buildUserContent(req) }];

  try {
    for (let turn = 0; turn < MAX_TURNS; turn += 1) {
      const response = await client.messages.create({
        model: MODEL,
        max_tokens: 16_000,
        system: SYSTEM,
        thinking: { type: 'adaptive' },
        output_config: { effort: 'high', format: ANALYSIS_JSON_SCHEMA },
        tools: [{ type: 'web_search_20260209', name: 'web_search', max_uses: MAX_SEARCHES }],
        messages,
      });

      // A long server-tool turn can stop early; resume it instead of returning a stub.
      if (response.stop_reason === 'pause_turn') {
        messages.push({ role: 'assistant', content: response.content });
        continue;
      }
      if (response.stop_reason === 'refusal') {
        throw new AnalysisFailure('The model declined to analyse this content', 422);
      }

      const text = response.content
        .filter((b): b is Anthropic.TextBlock => b.type === 'text')
        .map((b) => b.text)
        .join('\n')
        .trim();

      if (!text) throw new AnalysisFailure('Empty response from model', 502);
      return coerceReport(extractJson(text));
    }
    throw new AnalysisFailure('Analysis did not converge', 504);
  } catch (err) {
    if (err instanceof AnalysisFailure) throw err;
    if (err instanceof Anthropic.RateLimitError) throw new AnalysisFailure('Upstream rate limit', 429);
    if (err instanceof Anthropic.AuthenticationError) throw new AnalysisFailure('Invalid API key', 500);
    if (err instanceof Anthropic.BadRequestError) throw new AnalysisFailure(`Rejected: ${err.message}`, 400);
    if (err instanceof Anthropic.APIConnectionError) throw new AnalysisFailure('Upstream unreachable', 503);
    if (err instanceof Anthropic.InternalServerError) throw new AnalysisFailure('Upstream server error', 502);
    if (err instanceof Anthropic.APIError) throw new AnalysisFailure('Upstream error', 502);
    throw new AnalysisFailure('Unexpected analysis failure', 500);
  }
}
