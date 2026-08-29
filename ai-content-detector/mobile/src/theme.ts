export const theme = {
  bg: '#0B1120',
  card: '#151C2E',
  cardAlt: '#1D2739',
  text: '#E8EDF7',
  textDim: '#93A0B8',
  border: '#26314A',
  good: '#3DD68C',
  warn: '#F5B841',
  bad: '#F2545B',
  accent: '#5B8DEF',
  radius: 16,
} as const;

export function scoreColor(score: number): string {
  if (score >= 70) return theme.good;
  if (score >= 40) return theme.warn;
  return theme.bad;
}
