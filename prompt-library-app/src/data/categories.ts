import { Category } from './types';

export const CATEGORIES: Category[] = [
  {
    id: 'writing',
    emoji: '✍️',
    color: '#8B5CF6',
    title: { he: 'כתיבה ותוכן', en: 'Writing & Content' },
    description: {
      he: 'מאמרים, פוסטים, ניוזלטרים ושכתוב טקסטים',
      en: 'Articles, posts, newsletters and rewriting',
    },
  },
  {
    id: 'marketing',
    emoji: '📣',
    color: '#EC4899',
    title: { he: 'שיווק ומכירות', en: 'Marketing & Sales' },
    description: {
      he: 'קופי, קמפיינים, דפי נחיתה ורשתות חברתיות',
      en: 'Copy, campaigns, landing pages and social media',
    },
  },
  {
    id: 'business',
    emoji: '💼',
    color: '#F59E0B',
    title: { he: 'עסקים וניהול', en: 'Business & Management' },
    description: {
      he: 'תוכניות עסקיות, מיילים, סיכומים והחלטות',
      en: 'Business plans, emails, summaries and decisions',
    },
  },
  {
    id: 'coding',
    emoji: '💻',
    color: '#3B82F6',
    title: { he: 'קוד ופיתוח', en: 'Code & Development' },
    description: {
      he: 'כתיבת קוד, דיבוג, ריוויו וארכיטקטורה',
      en: 'Writing code, debugging, reviews and architecture',
    },
  },
  {
    id: 'learning',
    emoji: '🎓',
    color: '#10B981',
    title: { he: 'לימודים וידע', en: 'Learning & Knowledge' },
    description: {
      he: 'הסברים, סיכומי חומר, תרגול ושפות',
      en: 'Explanations, study summaries, practice and languages',
    },
  },
  {
    id: 'productivity',
    emoji: '⚡',
    color: '#06B6D4',
    title: { he: 'פרודוקטיביות', en: 'Productivity' },
    description: {
      he: 'תכנון יום, סדרי עדיפויות, הרגלים ומשימות',
      en: 'Daily planning, priorities, habits and tasks',
    },
  },
  {
    id: 'images',
    emoji: '🎨',
    color: '#F97316',
    title: { he: 'יצירת תמונות', en: 'Image Generation' },
    description: {
      he: 'פרומפטים ליצירת תמונות, לוגואים ואיורים',
      en: 'Prompts for images, logos and illustrations',
    },
  },
  {
    id: 'personal',
    emoji: '🏠',
    color: '#84CC16',
    title: { he: 'אישי ויומיומי', en: 'Personal & Everyday' },
    description: {
      he: 'בישול, כושר, טיולים, מתנות והחלטות אישיות',
      en: 'Cooking, fitness, travel, gifts and life decisions',
    },
  },
];

export function getCategory(id: string): Category | undefined {
  return CATEGORIES.find((c) => c.id === id);
}
