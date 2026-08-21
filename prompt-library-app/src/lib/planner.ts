import { Blueprint, BLUEPRINTS, getBlueprint, ProjectType } from '../data/blueprints';
import { AIModelId, Locale } from '../data/types';

export interface PlanStep {
  id: string;
  index: number;
  title: string;
  outcome: string;
  prompt: string;
  modelRatings: Record<AIModelId, number>;
  ratingNote: string;
}

export interface Plan {
  goal: string;
  type: ProjectType;
  typeTitle: string;
  emoji: string;
  color: string;
  steps: PlanStep[];
}

const GOAL_TOKEN = '{goal}';

/**
 * Score each blueprint by how many of its keywords appear in the text.
 * Longer keywords win ties, so "אפליקציה" beats a stray "עסק".
 */
export function detectProjectType(text: string): ProjectType {
  const haystack = ` ${text.toLowerCase()} `;
  let best: { type: ProjectType; score: number } = { type: 'generic', score: 0 };

  for (const blueprint of BLUEPRINTS) {
    const words = [...blueprint.keywords.he, ...blueprint.keywords.en];
    let score = 0;
    for (const word of words) {
      if (haystack.includes(word.toLowerCase())) score += word.length;
    }
    if (score > best.score) best = { type: blueprint.id, score };
  }

  return best.type;
}

/** Trim the user's text so it reads naturally when spliced into a prompt. */
function normalizeGoal(goal: string): string {
  return goal.trim().replace(/\s+/g, ' ').replace(/[.!?]+$/, '');
}

export function buildPlan(goal: string, locale: Locale, forcedType?: ProjectType): Plan {
  const clean = normalizeGoal(goal);
  const type = forcedType ?? detectProjectType(clean);
  const blueprint: Blueprint = getBlueprint(type);

  return {
    goal: clean,
    type,
    typeTitle: blueprint.title[locale],
    emoji: blueprint.emoji,
    color: blueprint.color,
    steps: blueprint.steps.map((step, index) => ({
      id: step.id,
      index: index + 1,
      title: step.title[locale],
      outcome: step.outcome[locale],
      prompt: step.prompt[locale].split(GOAL_TOKEN).join(clean),
      modelRatings: step.modelRatings,
      ratingNote: step.ratingNote[locale],
    })),
  };
}

/** The whole plan as one shareable document. */
export function planToText(plan: Plan, locale: Locale): string {
  const heading =
    locale === 'he'
      ? `תוכנית פרומפטים — ${plan.goal}`
      : `Prompt plan — ${plan.goal}`;
  const stepWord = locale === 'he' ? 'שלב' : 'Step';
  const bestWord = locale === 'he' ? 'הכי מתאים' : 'Best with';

  const body = plan.steps
    .map((step) => {
      const top = topModel(step.modelRatings);
      return `${stepWord} ${step.index}: ${step.title}\n${bestWord}: ${MODEL_LABEL[top]}\n\n${step.prompt}`;
    })
    .join('\n\n———\n\n');

  return `${heading}\n\n${body}`;
}

const MODEL_LABEL: Record<AIModelId, string> = {
  claude: 'Claude',
  chatgpt: 'ChatGPT',
  gemini: 'Gemini',
  grok: 'Grok',
};

export function topModel(ratings: Record<AIModelId, number>): AIModelId {
  return (Object.keys(ratings) as AIModelId[]).reduce((best, id) =>
    ratings[id] > ratings[best] ? id : best
  );
}

/** Example goals shown as tappable chips on the build screen. */
export const EXAMPLE_GOALS: Record<Locale, string[]> = {
  he: [
    'אפליקציה לניהול כושר וארוחות',
    'לפתוח בית קפה שכונתי',
    'לבנות קהילה בלינקדאין בתחום הנדל"ן',
    'ללמוד פייתון עד רמת עבודה',
    'לארגן חתונה ל-150 איש',
    'לכתוב ספר על יזמות',
  ],
  en: [
    'An app for tracking workouts and meals',
    'Open a neighborhood coffee shop',
    'Build a LinkedIn audience in real estate',
    'Learn Python to a job-ready level',
    'Organize a wedding for 150 guests',
    'Write a book about entrepreneurship',
  ],
};
