import AsyncStorage from '@react-native-async-storage/async-storage';

import { classifyBloodPressure } from './bloodPressure';
import { loadReadings, saveReadings } from './storage';
import type { BloodPressureReading } from '../types/models';

const DEMO_SEEDED_FLAG = 'bp.progressiveDemoSeeded.v1';

/** Variación pseudoaleatoria estable por índice (misma curva en cada instalación). */
function detNoise(i: number, magnitude: number): number {
  const s = Math.sin((i + 1) * 127.1 + 31.7) * 10000;
  return Math.round((s - Math.floor(s)) * 2 * magnitude) - magnitude;
}

/**
 * Genera mediciones ficticias repartidas en ~90 días, empeorando de forma gradual
 * (útil para probar gráficas, tablas y distribución sin backend).
 * Orden del array: más reciente primero (igual que el resto de la app).
 */
export function generateProgressiveWorseningReadings(): BloodPressureReading[] {
  const n = 52;
  const spanDays = 90;
  const now = Date.now();
  const msDay = 86400000;
  const items: BloodPressureReading[] = [];

  for (let i = 0; i < n; i++) {
    const t = n <= 1 ? 1 : i / (n - 1);
    const daysAgo = Math.round(spanDays * (1 - t));
    const hourOffset = ((i * 23) % 11) + 8;
    const minuteOffset = (i * 7) % 50;
    const createdAt = new Date(
      now - daysAgo * msDay - hourOffset * 3600000 - minuteOffset * 60000,
    ).toISOString();

    const sys = Math.min(
      175,
      Math.max(108, Math.round(116 + t * 46 + detNoise(i, 5))),
    );
    const dia = Math.min(
      105,
      Math.max(68, Math.round(72 + t * 25 + detNoise(i, 4))),
    );
    const heartRate = Math.min(
      98,
      Math.max(58, Math.round(66 + t * 14 + detNoise(i, 3))),
    );

    let symptoms: string | undefined;
    let note: string | undefined;
    if (sys >= 135 && i % 6 === 0) {
      symptoms = 'Cefalea leve';
    }
    if (sys >= 145 && i % 9 === 0) {
      note = 'Sensación de fatiga';
    }

    const classified = classifyBloodPressure(sys, dia);
    items.push({
      id: `demo-prog-${i}-${createdAt}`,
      createdAt,
      systolic: sys,
      diastolic: dia,
      heartRate,
      symptoms,
      note,
      riskLevel: classified.level,
      riskLabel: classified.label,
    });
  }

  return items.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

/**
 * Si no hay mediciones guardadas y aún no se sembró el demo progresivo, genera y persiste datos.
 * Si el usuario borró todo después del primer demo, no se vuelve a rellenar sola (respeta lista vacía).
 */
export async function ensureProgressiveDemoSeeded(): Promise<BloodPressureReading[]> {
  const existing = await loadReadings();
  if (existing.length > 0) {
    return existing;
  }
  const alreadySeeded = await AsyncStorage.getItem(DEMO_SEEDED_FLAG);
  if (alreadySeeded === '1') {
    return [];
  }
  const generated = generateProgressiveWorseningReadings();
  await saveReadings(generated);
  await AsyncStorage.setItem(DEMO_SEEDED_FLAG, '1');
  return generated;
}

/** Para volver a obtener el demo desde cero: borrar lecturas y llamar a esto, o borrar la clave en almacenamiento. */
export async function clearProgressiveDemoSeedFlag(): Promise<void> {
  await AsyncStorage.removeItem(DEMO_SEEDED_FLAG);
}
