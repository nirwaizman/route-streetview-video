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

  // Plan builder
  tabBuild: { he: 'בנה לי', en: 'Build' },
  buildTitle: { he: 'מה בא לך לבנות?', en: 'What do you want to build?' },
  buildIntro: {
    he: 'תאר במילים שלך מה אתה רוצה לעשות, ואבנה לך סדרת פרומפטים מסודרת — שלב אחרי שלב עד שזה מוכן — עם המלצה איזה AI הכי מתאים לכל שלב.',
    en: 'Describe in your own words what you want to do, and I will build you an ordered series of prompts — step by step until it is ready — with the best AI for each step.',
  },
  buildPlaceholder: {
    he: 'למשל: אפליקציה לניהול כושר וארוחות',
    en: 'For example: an app for tracking workouts and meals',
  },
  buildAction: { he: 'בנה לי תוכנית', en: 'Build my plan' },
  buildExamples: { he: 'או בחר דוגמה:', en: 'Or pick an example:' },
  buildTooShort: {
    he: 'כתוב עוד קצת כדי שאבין מה אתה רוצה לבנות',
    en: 'Write a bit more so I can tell what you want to build',
  },
  planTitle: { he: 'תוכנית הפרומפטים שלך', en: 'Your prompt plan' },
  planSteps: { he: 'שלבים', en: 'steps' },
  planStep: { he: 'שלב', en: 'Step' },
  planDone: { he: 'הושלם', en: 'Done' },
  planProgress: { he: 'הושלמו', en: 'completed' },
  planCopyAll: { he: 'העתק את כל התוכנית', en: 'Copy the whole plan' },
  planTypeLabel: { he: 'זיהיתי פרויקט מסוג', en: 'Detected project type' },
  planHint: {
    he: 'הפעל כל פרומפט בכלי המומלץ לפי הסדר. התוצאה של שלב אחד מזינה את הבא.',
    en: 'Run each prompt in its recommended tool, in order. Each step feeds the next.',
  },
  planEmpty: { he: 'לא נמצאה תוכנית', en: 'No plan found' },
  showPrompt: { he: 'הצג פרומפט', en: 'Show prompt' },
  hidePrompt: { he: 'הסתר', en: 'Hide' },

  // Plan source
  planLoading: {
    he: 'בונה לך תוכנית מותאמת אישית…',
    en: 'Building your personalized plan…',
  },
  planLoadingHint: {
    he: 'זה לוקח כמה עשרות שניות — התוכנית נכתבת במיוחד עבור מה שתיארת',
    en: 'This takes a few dozen seconds — the plan is written specifically for what you described',
  },
  planSourceAI: { he: '✨ נכתב עבורך', en: '✨ Written for you' },
  planSourceOffline: { he: '📋 תוכנית מובנית', en: '📋 Built-in plan' },
  planFallbackRateLimited: {
    he: 'הגעת למכסת התוכניות המותאמות לשעה זו — הנה התוכנית המובנית בינתיים.',
    en: 'You have hit the hourly limit for custom plans — here is the built-in one meanwhile.',
  },
  planFallbackUnreachable: {
    he: 'לא הצלחתי להתחבר לשירות התוכניות, אז הרכבתי לך תוכנית מובנית.',
    en: 'Could not reach the plan service, so here is a built-in plan instead.',
  },
  planFallbackRefused: {
    he: 'לא הצלחתי לבנות תוכנית מותאמת למטרה הזו — הנה תוכנית כללית.',
    en: 'Could not build a custom plan for this goal — here is a general one.',
  },
  planRetry: { he: 'נסה שוב', en: 'Try again' },
} as const;

export type UIKey = keyof typeof UI;

export function t(key: UIKey, locale: Locale): string {
  return UI[key][locale];
}
