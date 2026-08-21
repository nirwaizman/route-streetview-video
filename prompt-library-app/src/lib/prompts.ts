import { PROMPTS } from '../data/prompts';
import { Locale, Prompt } from '../data/types';

/** Matches [placeholder] segments the user is expected to replace. */
const PLACEHOLDER_RE = /\[([^\][\n]+)\]/g;

export function extractPlaceholders(text: string): string[] {
  const found = text.match(PLACEHOLDER_RE) ?? [];
  const unique: string[] = [];
  for (const raw of found) {
    const label = raw.slice(1, -1);
    if (!unique.includes(label)) unique.push(label);
  }
  return unique;
}

export function fillPlaceholders(text: string, values: Record<string, string>): string {
  return text.replace(PLACEHOLDER_RE, (match, label: string) => {
    const value = values[label]?.trim();
    return value ? value : match;
  });
}

export function searchPrompts(query: string, locale: Locale): Prompt[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return PROMPTS.filter((p) => {
    const haystack = [
      p.title[locale],
      p.title[locale === 'he' ? 'en' : 'he'],
      p.text[locale],
      ...p.tags.he,
      ...p.tags.en,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}
