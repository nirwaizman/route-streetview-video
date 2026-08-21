export const theme = {
  colors: {
    bg: '#0F172A',
    surface: '#1E293B',
    surfaceAlt: '#293548',
    border: '#334155',
    text: '#F1F5F9',
    textMuted: '#94A3B8',
    accent: '#6366F1',
    accentSoft: '#818CF8',
    star: '#FBBF24',
    success: '#22C55E',
  },
  radius: { sm: 8, md: 12, lg: 16, pill: 999 },
  spacing: (n: number) => n * 4,
  font: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 22,
    xxl: 28,
  },
} as const;
