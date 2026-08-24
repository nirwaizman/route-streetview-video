import type { AnalysisScores, ClaimCheck, Signal, Verdict } from '../types';

/**
 * Folds independent, weakly-informative signals into two scores.
 *
 * Each signal contributes `impact * weight`, but with diminishing returns: three
 * medium signals should not add up to a false certainty. `confidence` reflects how
 * much evidence mass we actually accumulated, and callers must show it to the user.
 */

const NEUTRAL_AI = 25;
const NEUTRAL_TRUTH = 65;

function saturate(total: number): number {
  // tanh-like squash without Math.tanh precision concerns on old engines
  const k = 45;
  return (k * total) / (k + Math.abs(total));
}

function clamp(n: number, lo = 0, hi = 100): number {
  if (!Number.isFinite(n)) return (lo + hi) / 2;
  return Math.min(hi, Math.max(lo, n));
}

export interface FuseInput {
  signals: Signal[];
  claims: ClaimCheck[];
  /** 0..100 from the server model, when available. */
  serverAiLikelihood?: number;
  serverTruthScore?: number;
  /** 0..1 */
  serverConfidence?: number;
  /** Amount of analysable content: short posts can never yield high confidence. */
  contentMass: number;
}

export function fuse(input: FuseInput): AnalysisScores {
  const { signals, claims, contentMass } = input;

  let aiTotal = 0;
  let truthTotal = 0;
  let evidence = 0;

  for (const s of signals) {
    const contribution = s.impact * s.weight;
    if (s.axis === 'ai' || s.axis === 'both') aiTotal += contribution;
    if (s.axis === 'truth' || s.axis === 'both') truthTotal += contribution;
    evidence += Math.abs(s.impact) * s.weight;
  }

  // Fact-check verdicts dominate the truth axis when the server managed to run them.
  for (const c of claims) {
    if (c.status === 'disputed') {
      truthTotal += 45;
      evidence += 45;
    } else if (c.status === 'unsupported') {
      truthTotal += 18;
      evidence += 18;
    } else if (c.status === 'supported') {
      truthTotal -= 30;
      evidence += 30;
    }
  }

  let aiLikelihood = clamp(NEUTRAL_AI + saturate(aiTotal));
  let truthScore = clamp(NEUTRAL_TRUTH - saturate(truthTotal));

  if (input.serverAiLikelihood !== undefined) {
    const w = clamp(input.serverConfidence ?? 0.7, 0, 1);
    aiLikelihood = clamp(aiLikelihood * (1 - w) + input.serverAiLikelihood * w);
  }
  if (input.serverTruthScore !== undefined) {
    const w = clamp(input.serverConfidence ?? 0.7, 0, 1);
    truthScore = clamp(truthScore * (1 - w) + input.serverTruthScore * w);
  }

  const massFactor = clamp(contentMass / 120, 0, 1);
  const evidenceFactor = clamp(evidence / 90, 0, 1);
  const serverBoost = input.serverConfidence ?? 0;
  const confidence = clamp(
    0.15 + 0.35 * massFactor + 0.25 * evidenceFactor + 0.25 * serverBoost,
    0,
    0.97,
  );

  return {
    aiLikelihood: Math.round(aiLikelihood),
    truthScore: Math.round(truthScore),
    confidence: Number(confidence.toFixed(2)),
  };
}

export function toVerdict(scores: AnalysisScores): Verdict {
  const { truthScore, confidence } = scores;
  // With thin evidence we refuse to make a strong call in either direction.
  if (confidence < 0.35) return 'uncertain';
  if (truthScore >= 78) return 'likely_authentic';
  if (truthScore >= 60) return 'probably_authentic';
  if (truthScore >= 40) return 'uncertain';
  if (truthScore >= 22) return 'probably_misleading';
  return 'likely_fabricated';
}

export const VERDICT_LABEL: Record<Verdict, string> = {
  likely_authentic: 'ככל הנראה אמין',
  probably_authentic: 'כנראה אמין',
  uncertain: 'לא ניתן להכריע',
  probably_misleading: 'כנראה מטעה',
  likely_fabricated: 'ככל הנראה מזויף',
};
