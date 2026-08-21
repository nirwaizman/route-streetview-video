import { Locale } from '../data/types';

export const UI = {
  appName: { he: 'PromptLib', en: 'PromptLib' },
  tagline: {
    he: 'ספריית הפרומפטים שלך ל-AI',
    en: 'Your AI prompt library',
  },
  tabHome: { he: 'בית', en: 'Home' },
  tabSearch: { he: 'חיפוש', en: 'Search' },
  tabFavorites: { he: 'מועדפים', en: 'Favorites' },
  categories: { he: 'קטגוריות', en: 'Categories' },
  featured: { he: 'פרומפטים מומלצים', en: 'Featured prompts' },
  searchPlaceholder: { he: 'חפש פרומפט, נושא או תגית…', en: 'Search prompts, topics or tags…' },
  searchEmpty: {
    he: 'הקלד כדי לחפש בכל הפרומפטים',
    en: 'Start typing to search all prompts',
  },
  noResults: { he: 'לא נמצאו תוצאות', en: 'No results found' },
  noFavorites: {
    he: 'עדיין אין מועדפים. סמן ⭐ על פרומפט כדי לשמור אותו כאן.',
    en: 'No favorites yet. Tap ⭐ on a prompt to save it here.',
  },
  bestFor: { he: 'הכי מתאים ל', en: 'Best for' },
  modelScores: { he: 'איזה AI הכי מתאים?', en: 'Which AI fits best?' },
  fillPlaceholders: { he: 'מלא את הפרטים', en: 'Fill in the details' },
  promptText: { he: 'הפרומפט', en: 'The prompt' },
  copy: { he: 'העתק', en: 'Copy' },
  copied: { he: 'הועתק!', en: 'Copied!' },
  share: { he: 'שתף', en: 'Share' },
  favorite: { he: 'שמור', en: 'Save' },
  favorited: { he: 'שמור', en: 'Saved' },
  promptsCount: { he: 'פרומפטים', en: 'prompts' },
  language: { he: 'English', en: 'עברית' },
  notFound: { he: 'הפרומפט לא נמצא', en: 'Prompt not found' },
  back: { he: 'חזרה', en: 'Back' },
  restartForRTL: {
    he: 'הפעל מחדש את האפליקציה כדי להחיל את כיוון הכתיבה',
    en: 'Restart the app to apply the new text direction',
  },
} as const;

export type UIKey = keyof typeof UI;

export function t(key: UIKey, locale: Locale): string {
  return UI[key][locale];
}
