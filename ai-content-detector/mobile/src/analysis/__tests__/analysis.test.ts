import { analyzeText } from '../textHeuristics';
import { fuse, toVerdict } from '../fuse';

describe('analyzeText', () => {
  it('handles empty and whitespace input without throwing', () => {
    for (const input of ['', '   ', '\n\n']) {
      const result = analyzeText(input);
      expect(result.wordCount).toBe(0);
      expect(result.signals).toHaveLength(0);
    }
  });

  it('flags sensational chain messages', () => {
    const result = analyzeText(
      'דחוף! שתפו לפני שימחקו!!! הרופאים בהלם — תרופת פלא חדשה מוכחת ב-100%!',
    );
    expect(result.signals.map((s) => s.id)).toEqual(expect.arrayContaining(['truth.hype']));
    expect(result.language).toBe('he');
  });

  it('rewards a credible source link', () => {
    const result = analyzeText('לפי הדיווח, האינפלציה ירדה ב-2%. https://www.reuters.com/markets/x');
    const source = result.signals.find((s) => s.id === 'truth.credibleSource');
    expect(source).toBeDefined();
    expect(source?.impact).toBeLessThan(0);
  });

  it('does not crash on malformed URLs', () => {
    expect(() => analyzeText('כתבה כאן: https://[[[not-a-url')).not.toThrow();
  });

  it('catches explicit model self-disclosure', () => {
    const result = analyzeText('As an AI language model, I cannot verify this claim.');
    expect(result.signals.some((s) => s.id === 'ai.selfDeclared')).toBe(true);
  });
});

describe('fuse', () => {
  it('never leaves the 0..100 range even with extreme signals', () => {
    const scores = fuse({
      signals: Array.from({ length: 20 }, (_, i) => ({
        id: `s${i}`,
        axis: 'both' as const,
        impact: 90,
        weight: 1,
        label: 'x',
      })),
      claims: [],
      contentMass: 500,
    });
    expect(scores.truthScore).toBeGreaterThanOrEqual(0);
    expect(scores.aiLikelihood).toBeLessThanOrEqual(100);
  });

  it('refuses a strong verdict when confidence is low', () => {
    const scores = fuse({ signals: [], claims: [], contentMass: 3 });
    expect(scores.confidence).toBeLessThan(0.35);
    expect(toVerdict(scores)).toBe('uncertain');
  });

  it('lets a disputed fact-check drive the verdict down', () => {
    const scores = fuse({
      signals: [],
      claims: [
        { claim: 'x', status: 'disputed', explanation: '', sources: [] },
        { claim: 'y', status: 'disputed', explanation: '', sources: [] },
      ],
      contentMass: 200,
      serverTruthScore: 10,
      serverConfidence: 0.8,
    });
    expect(scores.truthScore).toBeLessThan(30);
    expect(toVerdict(scores)).toBe('likely_fabricated');
  });
});
