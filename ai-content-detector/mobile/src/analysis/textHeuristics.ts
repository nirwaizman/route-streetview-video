import type { Language, Signal } from '../types';

/**
 * On-device linguistic heuristics.
 *
 * These are *weak* classifiers on purpose: they never see the model that wrote the
 * text, so every signal carries a weight and the caller is expected to fold them
 * into a confidence-aware score rather than treating any one of them as proof.
 */

export interface TextAnalysis {
  language: Language;
  wordCount: number;
  signals: Signal[];
  /** Sentences worth fact-checking, best effort, capped. */
  candidateClaims: string[];
  urls: string[];
}

const HE_RANGE = /[֐-׿]/;
const EN_RANGE = /[A-Za-z]/;
/** Zero-width / bidi marks: LLM output pasted through web UIs often carries them. */
const INVISIBLE = /[​-‏‪-‮⁠﻿]/g;
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu;

const AI_PHRASES_HE = [
  'חשוב לציין', 'יתרה מזאת', 'ראוי לציין', 'לסיכום', 'בסופו של דבר, חשוב',
  'ככלל אצבע', 'מהווה נדבך', 'בעולם של היום', 'אין ספק כי', 'מגוון רחב של',
  'צוללים לעומק', 'נתעמק', 'בין אם אתם', 'המדריך המלא', 'כמודל שפה',
];
const AI_PHRASES_EN = [
  "it's important to note", 'it is important to note', 'delve into', 'in conclusion',
  'moreover', 'furthermore', 'a testament to', 'navigating the', 'in the realm of',
  'as an ai language model', 'tapestry of', 'it is worth noting', 'unlock the potential',
];

const HYPE_HE = [
  'שתפו לפני שימחקו', 'הרשויות מסתירות', 'התקשורת לא תספר', 'זה מה שלא רוצים שתדעו',
  'הרופאים בהלם', 'תרופת פלא', 'מוכח ב-100%', 'דחוף! ', 'חובה לשתף', 'זעזוע',
  'המדע מסתיר', 'ניסוי בבני אדם', 'קשר שתיקה',
];
const HYPE_EN = [
  'share before they delete', 'they don’t want you to know', "they don't want you to know",
  'doctors are shocked', 'miracle cure', '100% proven', 'wake up sheeple', 'mainstream media hides',
  'urgent!!!', 'must share',
];

const CREDIBLE_HOSTS = [
  'reuters.com', 'apnews.com', 'bbc.com', 'nytimes.com', 'haaretz.co.il', 'ynet.co.il',
  'gov.il', 'who.int', 'nature.com', 'science.org', 'nih.gov', 'timesofisrael.com',
];

const URL_RE = /https?:\/\/[^\s<>"')\]]+/gi;

function detectLanguage(text: string): Language {
  const he = (text.match(new RegExp(HE_RANGE.source, 'g')) ?? []).length;
  const en = (text.match(new RegExp(EN_RANGE.source, 'g')) ?? []).length;
  if (he === 0 && en === 0) return 'unknown';
  if (he > 0 && en > 0 && Math.min(he, en) / Math.max(he, en) > 0.25) return 'mixed';
  return he >= en ? 'he' : 'en';
}

function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?？。])\s+|\n+/u)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(URL_RE, ' ')
    .split(/[^\p{L}\p{N}']+/u)
    .filter((w) => w.length > 1);
}

function stdev(values: number[]): number {
  if (values.length < 2) return 0;
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance = values.reduce((a, b) => a + (b - mean) ** 2, 0) / (values.length - 1);
  return Math.sqrt(variance);
}

function countPhrases(haystack: string, needles: string[]): string[] {
  const lower = haystack.toLowerCase();
  return needles.filter((n) => lower.includes(n.toLowerCase()));
}

function safeHostname(url: string): string | null {
  // RN's URL polyfill throws on malformed input; a bad link must not kill the analysis.
  try {
    return new URL(url).hostname.replace(/^www\./, '').toLowerCase();
  } catch {
    return null;
  }
}

export function analyzeText(raw: string): TextAnalysis {
  const text = (raw ?? '').normalize('NFC');
  const trimmed = text.trim();
  const signals: Signal[] = [];
  const urls = Array.from(new Set(trimmed.match(URL_RE) ?? []));
  const words = tokenize(trimmed);
  const sentences = splitSentences(trimmed);
  const language = detectLanguage(trimmed);

  if (trimmed.length === 0) {
    return { language: 'unknown', wordCount: 0, signals, candidateClaims: [], urls: [] };
  }

  // --- Machine-generation signals -------------------------------------------------
  const aiPhrases = [
    ...countPhrases(trimmed, AI_PHRASES_HE),
    ...countPhrases(trimmed, AI_PHRASES_EN),
  ];
  if (aiPhrases.length > 0) {
    signals.push({
      id: 'ai.phrases',
      axis: 'ai',
      impact: Math.min(30, aiPhrases.length * 12),
      weight: 0.6,
      label: 'ניסוחים אופייניים לכתיבת מודל שפה',
      evidence: aiPhrases.slice(0, 3).join(' · '),
    });
  }

  if (words.length >= 40) {
    const uniqueRatio = new Set(words).size / words.length;
    if (uniqueRatio < 0.42) {
      signals.push({
        id: 'ai.lowLexicalVariety',
        axis: 'ai',
        impact: 12,
        weight: 0.35,
        label: 'אוצר מילים חוזר על עצמו (טיפוסי לטקסט מיוצר)',
        evidence: `גיוון מילים ${(uniqueRatio * 100).toFixed(0)}%`,
      });
    }
  }

  if (sentences.length >= 5) {
    const lengths = sentences.map((s) => tokenize(s).length).filter((n) => n > 0);
    const sd = stdev(lengths);
    const mean = lengths.reduce((a, b) => a + b, 0) / Math.max(1, lengths.length);
    // Humans write bursty text; generated prose tends to hold a steady rhythm.
    if (mean > 6 && sd / mean < 0.28) {
      signals.push({
        id: 'ai.uniformRhythm',
        axis: 'ai',
        impact: 14,
        weight: 0.4,
        label: 'אורך משפטים אחיד באופן חריג',
        evidence: `ממוצע ${mean.toFixed(1)} מילים, סטייה ${sd.toFixed(1)}`,
      });
    }
  }

  const emDashes = (trimmed.match(/—/g) ?? []).length;
  if (emDashes >= 3 && words.length > 60) {
    signals.push({
      id: 'ai.emDash',
      axis: 'ai',
      impact: 8,
      weight: 0.25,
      label: 'שימוש צפוף בקו מפריד ארוך (—)',
      evidence: `${emDashes} מופעים`,
    });
  }

  const invisible = (trimmed.match(INVISIBLE) ?? []).length;
  if (invisible >= 3) {
    signals.push({
      id: 'ai.invisibleChars',
      axis: 'ai',
      impact: 10,
      weight: 0.3,
      label: 'תווים בלתי נראים שמאפיינים העתקה מממשק AI',
      evidence: `${invisible} תווים`,
    });
  }

  const emojiCount = (trimmed.match(EMOJI) ?? []).length;
  const hasTypoMarkers = /\b(\w)\1{2,}\b|\.\.\.\.|!!!/.test(trimmed);
  if (words.length > 80 && emojiCount === 0 && !hasTypoMarkers && /[.,]/.test(trimmed)) {
    signals.push({
      id: 'ai.tooClean',
      axis: 'ai',
      impact: 9,
      weight: 0.2,
      label: 'טקסט ארוך, מסודר לחלוטין וללא סממנים אישיים',
    });
  }

  if (/as an ai|כמודל שפה|אני מודל שפה/i.test(trimmed)) {
    signals.push({
      id: 'ai.selfDeclared',
      axis: 'ai',
      impact: 60,
      weight: 0.95,
      label: 'הטקסט מצהיר בעצמו שנכתב על ידי מודל שפה',
    });
  }

  // --- Credibility signals --------------------------------------------------------
  const hype = [...countPhrases(trimmed, HYPE_HE), ...countPhrases(trimmed, HYPE_EN)];
  if (hype.length > 0) {
    signals.push({
      id: 'truth.hype',
      axis: 'truth',
      impact: Math.min(35, hype.length * 15),
      weight: 0.65,
      label: 'שפה סנסציונית / קריאה לשיתוף דחוף',
      evidence: hype.slice(0, 3).join(' · '),
    });
  }

  const bangs = (trimmed.match(/!/g) ?? []).length;
  if (bangs >= 4) {
    signals.push({
      id: 'truth.exclamations',
      axis: 'truth',
      impact: Math.min(14, bangs * 2),
      weight: 0.3,
      label: 'ריבוי סימני קריאה',
      evidence: `${bangs} סימני קריאה`,
    });
  }

  const shoutWords = trimmed.split(/\s+/).filter((w) => w.length >= 4 && w === w.toUpperCase() && EN_RANGE.test(w));
  if (shoutWords.length >= 3) {
    signals.push({
      id: 'truth.allCaps',
      axis: 'truth',
      impact: 10,
      weight: 0.25,
      label: 'כתיבה באותיות גדולות (צעקה)',
      evidence: shoutWords.slice(0, 4).join(' '),
    });
  }

  if (/\b(100%|מאה אחוז)\b|מוכח מדעית|אין ספק ש/i.test(trimmed)) {
    signals.push({
      id: 'truth.absolutes',
      axis: 'truth',
      impact: 12,
      weight: 0.35,
      label: 'טענות מוחלטות ללא סייג',
    });
  }

  const hosts = urls.map(safeHostname).filter((h): h is string => h !== null);
  const credible = hosts.filter((h) => CREDIBLE_HOSTS.some((c) => h === c || h.endsWith(`.${c}`)));
  if (credible.length > 0) {
    signals.push({
      id: 'truth.credibleSource',
      axis: 'truth',
      impact: -18,
      weight: 0.5,
      label: 'מצורף קישור למקור מוכר',
      evidence: credible.slice(0, 3).join(', '),
    });
  } else if (urls.length === 0 && words.length > 60 && /\b\d{2,}\b|%/.test(trimmed)) {
    signals.push({
      id: 'truth.noSource',
      axis: 'truth',
      impact: 12,
      weight: 0.4,
      label: 'נתונים מספריים ללא מקור מצוטט',
    });
  }

  if (/(?:פורוורד|forwarded|העברה מקבוצה|קיבלתי מחבר)/i.test(trimmed)) {
    signals.push({
      id: 'truth.chainMessage',
      axis: 'truth',
      impact: 14,
      weight: 0.45,
      label: 'מאפייני הודעת שרשרת מועברת',
    });
  }

  const candidateClaims = sentences
    .filter((s) => {
      const w = tokenize(s).length;
      // A checkable claim is a full sentence that asserts something concrete.
      return w >= 5 && w <= 60 && /[\p{L}]/u.test(s) && !/^[#@]/.test(s);
    })
    .slice(0, 8);

  return { language, wordCount: words.length, signals, candidateClaims, urls };
}
