/**
 * Tokens visuales: claridad, baja carga cognitiva (salud digital), contraste legible.
 * Inspiración en tendencias mHealth 2025–2026 (UI sobria, datos claros, accesibilidad).
 */
export const theme = {
  color: {
    bg: '#f5f7fb',
    bgMuted: '#eef2f6',
    surface: '#ffffff',
    surfaceElevated: '#fafbff',
    text: '#0b1220',
    textMuted: '#5c6b7a',
    border: '#e2e8f0',
    borderFocus: '#bfdbfe',
    accent: '#1d4ed8',
    accentMuted: '#e8efff',
    success: '#059669',
    warning: '#d97706',
    danger: '#dc2626',
    crisis: '#7f1d1d',
  },
  space: {
    xs: 6,
    sm: 10,
    md: 16,
    lg: 22,
    xl: 28,
  },
  radius: {
    sm: 10,
    md: 14,
    lg: 20,
  },
  shadow: {
    card: {
      shadowColor: '#0b1220',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.07,
      shadowRadius: 18,
      elevation: 4,
    },
  },
  type: {
    title: { fontSize: 22, fontWeight: '700' as const },
    subtitle: { fontSize: 15, lineHeight: 22 },
    label: { fontSize: 12, fontWeight: '600' as const, letterSpacing: 0.35 },
    body: { fontSize: 15, lineHeight: 22 },
    small: { fontSize: 13, lineHeight: 18 },
  },
} as const;
