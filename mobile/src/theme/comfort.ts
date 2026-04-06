/**
 * Parámetros de UX para lectura y tacto cómodos (p. ej. personas mayores).
 * WCAG: objetivos táctiles recomendados ≥ 44 pt; aquí se usa un poco más.
 */
export const comfort = {
  hitSlop: { top: 14, bottom: 14, left: 14, right: 14 } as const,
  minTouch: 52,
  inputMinHeight: 56,
  body: 17,
  bodyLarge: 19,
  title: 22,
  label: 15,
  chip: 50,
  cardPadding: 20,
  stackGap: 16,
  lineHeightLoose: 24,
} as const;
