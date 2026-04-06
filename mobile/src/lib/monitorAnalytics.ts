import type { BloodPressureReading } from '../types/models';

export type DateRangePreset = 7 | 30 | 90 | 'all';

export function sortChronological(readings: BloodPressureReading[]): BloodPressureReading[] {
  return [...readings].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  );
}

/**
 * Filtra mediciones por ventana temporal. `all` devuelve todo el historial almacenado (útil para análisis / estudio).
 */
export function filterByDays(
  readings: BloodPressureReading[],
  preset: DateRangePreset,
): BloodPressureReading[] {
  const sorted = sortChronological(readings);
  if (preset === 'all') return sorted;
  const cutoff = Date.now() - preset * 24 * 60 * 60 * 1000;
  return sorted.filter((r) => new Date(r.createdAt).getTime() >= cutoff);
}

/** Firma estable de los datos (cronológico) para forzar actualización de gráficas cuando cambia cualquier lectura. */
export function readingsSeriesFingerprint(readings: BloodPressureReading[]): string {
  return sortChronological(readings)
    .map(
      (r) =>
        `${r.id}:${r.createdAt}:${r.systolic}:${r.diastolic}:${r.heartRate ?? ''}:${r.symptoms ?? ''}:${r.note ?? ''}`,
    )
    .join('|');
}

function median(nums: number[]): number {
  if (nums.length === 0) return 0;
  const s = [...nums].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

export type MetricStats = { min: number; max: number; mean: number; median: number };

export function metricStats(values: number[]): MetricStats | null {
  if (values.length === 0) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  return { min, max, mean, median: median(values) };
}

export function pulsePressure(sys: number, dia: number): number {
  return sys - dia;
}

export type ChartPoint = { value: number; label?: string };

function shortLabel(d: string): string {
  return new Date(d).toLocaleDateString(undefined, { month: '2-digit', day: '2-digit' });
}

export function buildDualPressureSeries(readings: BloodPressureReading[]): {
  sys: ChartPoint[];
  dia: ChartPoint[];
  pp: ChartPoint[];
} {
  const sys: ChartPoint[] = [];
  const dia: ChartPoint[] = [];
  const pp: ChartPoint[] = [];
  const n = readings.length;
  readings.forEach((r, i) => {
    const showLabel = n <= 7 || i === 0 || i === n - 1 || i === Math.floor(n / 2);
    const lbl = showLabel ? shortLabel(r.createdAt) : '';
    sys.push({ value: r.systolic, label: lbl });
    dia.push({ value: r.diastolic, label: lbl });
    pp.push({ value: pulsePressure(r.systolic, r.diastolic), label: lbl });
  });
  return { sys, dia, pp };
}

/** Solo lecturas con frecuencia registrada (evita ceros en la gráfica). */
export function buildPulseSeries(readings: BloodPressureReading[]): ChartPoint[] {
  const withHr = readings.filter((r) => r.heartRate != null && r.heartRate > 0);
  const n = withHr.length;
  return withHr.map((r, i) => {
    const showLabel = n <= 6 || i === 0 || i === n - 1;
    return {
      value: r.heartRate!,
      label: showLabel ? shortLabel(r.createdAt) : '',
    };
  });
}

export function ensureTwoPoints(points: ChartPoint[]): ChartPoint[] {
  if (points.length === 0) return [];
  if (points.length === 1) {
    const p = points[0];
    return [
      { value: p.value, label: p.label ?? '' },
      { value: p.value, label: '' },
    ];
  }
  return points;
}

export function latestReading(readings: BloodPressureReading[]): BloodPressureReading | null {
  if (readings.length === 0) return null;
  return [...readings].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  )[0];
}

/** Rangos de referencia tipo tabla comparativa (sistólica / diastólica por separado). */
export type RefBucket = 'low' | 'optimal' | 'normal' | 'highNormal' | 'hypertension';

export function bucketSystolic(sys: number): RefBucket {
  if (sys < 90) return 'low';
  if (sys < 120) return 'optimal';
  if (sys < 130) return 'normal';
  if (sys < 140) return 'highNormal';
  return 'hypertension';
}

export function bucketDiastolic(dia: number): RefBucket {
  if (dia < 60) return 'low';
  if (dia < 80) return 'optimal';
  if (dia < 85) return 'normal';
  if (dia < 90) return 'highNormal';
  return 'hypertension';
}

const EMPTY_BUCKETS: Record<RefBucket, number> = {
  low: 0,
  optimal: 0,
  normal: 0,
  highNormal: 0,
  hypertension: 0,
};

export function distributionByBuckets(readings: BloodPressureReading[]): {
  sys: Record<RefBucket, number>;
  dia: Record<RefBucket, number>;
} {
  const sys = { ...EMPTY_BUCKETS };
  const dia = { ...EMPTY_BUCKETS };
  for (const r of readings) {
    sys[bucketSystolic(r.systolic)] += 1;
    dia[bucketDiastolic(r.diastolic)] += 1;
  }
  return { sys, dia };
}

export const REF_BUCKET_LABELS: Record<RefBucket, string> = {
  low: 'Baja',
  optimal: 'Óptima',
  normal: 'Normal',
  highNormal: 'Alta (límite)',
  hypertension: 'Hipertensión',
};
