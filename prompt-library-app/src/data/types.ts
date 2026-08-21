export type Locale = 'he' | 'en';

export type Localized = Record<Locale, string>;

export type AIModelId = 'claude' | 'chatgpt' | 'gemini' | 'grok';

export interface AIModelInfo {
  id: AIModelId;
  name: string;
  emoji: string;
  color: string;
}

export interface Category {
  id: string;
  emoji: string;
  color: string;
  title: Localized;
  description: Localized;
}

export interface Prompt {
  id: string;
  categoryId: string;
  featured?: boolean;
  title: Localized;
  /** Prompt body. Placeholders use [square brackets] and are user-editable. */
  text: Localized;
  tags: { he: string[]; en: string[] };
  /** Suitability score 1-10 per model for this kind of task. */
  modelRatings: Record<AIModelId, number>;
  /** Short bilingual note on why the top model fits best. */
  ratingNote: Localized;
}
