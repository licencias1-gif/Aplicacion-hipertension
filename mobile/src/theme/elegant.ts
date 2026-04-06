/**
 * Tokens alineados con la pantalla de acceso: gradiente oscuro, tipografía clara, acento dorado.
 */
export const elegant = {
  bg: '#0a0a0a',
  gradient: ['#353535', '#1c1c1c', '#0a0a0a'] as const,
  gradientLocations: [0, 0.42, 1] as const,
  text: '#f8fafc',
  /** Un poco más claro que antes para mejor contraste con fondo oscuro. */
  textSoft: 'rgba(248,250,252,0.78)',
  muted: '#b8c5d6',
  line: 'rgba(255,255,255,0.28)',
  lineFocus: 'rgba(255,255,255,0.55)',
  gold: '#e8c547',
  danger: '#fca5a5',
  surface: 'rgba(255,255,255,0.04)',
  surfaceHover: 'rgba(255,255,255,0.07)',
  cardBorder: 'rgba(255,255,255,0.14)',
  inputBg: 'rgba(0,0,0,0.35)',
  /** Series sobre fondo oscuro */
  chart: {
    systolic: '#f87171',
    diastolic: '#4ade80',
    pulse: '#60a5fa',
    pulsePressure: '#e8c547',
    axis: '#64748b',
    grid: 'rgba(255,255,255,0.1)',
  },
} as const;
