import type { RiskLevel } from '../types/models';

export type Classification = {
  level: RiskLevel;
  label: string;
  detail: string;
};

/**
 * Clasificación práctica para autocontrol (orientación).
 * No sustituye criterio médico ni diagnóstico formal.
 */
export function classifyBloodPressure(systolic: number, diastolic: number): Classification {
  if (!Number.isFinite(systolic) || !Number.isFinite(diastolic) || systolic <= 0 || diastolic <= 0) {
    return {
      level: 'invalid',
      label: 'Dato incompleto',
      detail: 'Ingresa valores numéricos válidos de presión arterial.',
    };
  }

  if (systolic >= 180 || diastolic >= 120) {
    return {
      level: 'crisis',
      label: 'Crisis hipertensiva',
      detail:
        'Valores muy elevados. Busca valoración médica urgente si hay dolor de pecho, déficit neurológico, disnea o síntomas graves.',
    };
  }

  if (systolic >= 140 || diastolic >= 90) {
    return {
      level: 'stage2',
      label: 'Hipertensión tipo 2',
      detail: 'Control médico cercano y seguimiento estructurado. Evita automedicación.',
    };
  }

  if (systolic >= 130 || diastolic >= 80) {
    return {
      level: 'stage1',
      label: 'Hipertensión tipo 1',
      detail: 'Requiere confirmación y plan con profesional de salud; refuerza hábitos saludables.',
    };
  }

  if (systolic >= 120 && systolic <= 129 && diastolic < 80) {
    return {
      level: 'elevated',
      label: 'Presión elevada',
      detail: 'Seguimiento preventivo: dieta baja en sodio, actividad física y control periódico.',
    };
  }

  if (systolic < 90 || diastolic < 60) {
    return {
      level: 'low',
      label: 'Hipotensión posible',
      detail: 'Si hay mareo u otro síntoma, consulta. Repite medición en condiciones adecuadas.',
    };
  }

  return {
    level: 'normal',
    label: 'Rango usual',
    detail: 'Mantén medición regular y adherencia a indicaciones médicas.',
  };
}

export function riskColor(level: RiskLevel): string {
  switch (level) {
    case 'crisis':
      return '#7f1d1d';
    case 'stage2':
      return '#dc2626';
    case 'stage1':
      return '#ea580c';
    case 'elevated':
      return '#ca8a04';
    case 'normal':
      return '#16a34a';
    case 'low':
      return '#2563eb';
    default:
      return '#64748b';
  }
}
