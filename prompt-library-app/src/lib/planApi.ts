import { AIModelId, Locale } from '../data/types';
import { buildPlan, Plan, PlanStep } from './planner';

/**
 * Base URL of the plan server (prompt-library-app/server). Set it in .env as
 * EXPO_PUBLIC_PLAN_API_URL; leave it unset and the app runs fully offline on
 * the built-in blueprints.
 */
const API_URL = process.env.EXPO_PUBLIC_PLAN_API_URL;

// A full plan is a single large generation; measured at ~140s on the server's
// default effort. Cut this too fine and a working request gets thrown away in
// favour of the offline plan.
const REQUEST_TIMEOUT_MS = 240_000;

export type PlanSource = 'ai' | 'offline';

export interface SourcedPlan extends Plan {
  source: PlanSource;
  /** Why the AI plan was unavailable, when one was expected. */
  fallbackReason?: FallbackReason;
}

export type FallbackReason = 'not_configured' | 'refused' | 'rate_limited' | 'unreachable';

export function isPlanApiConfigured(): boolean {
  return typeof API_URL === 'string' && API_URL.length > 0;
}

interface ApiStep {
  title: string;
  outcome: string;
  prompt: string;
  modelRatings: Record<AIModelId, number>;
  ratingNote: string;
}

interface ApiPlan {
  projectType: string;
  emoji: string;
  steps: ApiStep[];
}

const AI_PLAN_COLOR = '#6366F1';

function toPlan(goal: string, payload: ApiPlan): SourcedPlan {
  return {
    goal,
    type: 'generic',
    typeTitle: payload.projectType,
    emoji: payload.emoji,
    color: AI_PLAN_COLOR,
    source: 'ai',
    steps: payload.steps.map(
      (step, index): PlanStep => ({
        id: `ai-${index}`,
        index: index + 1,
        title: step.title,
        outcome: step.outcome,
        prompt: step.prompt,
        modelRatings: step.modelRatings,
        ratingNote: step.ratingNote,
      })
    ),
  };
}

/**
 * Ask the server for a plan, falling back to the offline blueprint engine on
 * any failure — a plan the user can act on always beats an error screen.
 */
export async function requestPlan(goal: string, locale: Locale): Promise<SourcedPlan> {
  if (!API_URL) {
    return { ...buildPlan(goal, locale), source: 'offline', fallbackReason: 'not_configured' };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${API_URL.replace(/\/$/, '')}/api/plan`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ goal, locale }),
      signal: controller.signal,
    });

    if (!response.ok) {
      return offlineFallback(goal, locale, reasonForStatus(response.status));
    }

    const payload = (await response.json()) as ApiPlan;
    if (!Array.isArray(payload?.steps) || payload.steps.length === 0) {
      return offlineFallback(goal, locale, 'unreachable');
    }

    return toPlan(goal, payload);
  } catch {
    return offlineFallback(goal, locale, 'unreachable');
  } finally {
    clearTimeout(timeout);
  }
}

function reasonForStatus(status: number): FallbackReason {
  if (status === 429) return 'rate_limited';
  if (status === 422) return 'refused';
  return 'unreachable';
}

function offlineFallback(goal: string, locale: Locale, reason: FallbackReason): SourcedPlan {
  return { ...buildPlan(goal, locale), source: 'offline', fallbackReason: reason };
}
