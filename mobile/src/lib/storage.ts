import AsyncStorage from '@react-native-async-storage/async-storage';

import { classifyBloodPressure } from './bloodPressure';
import type { AppSettings, BloodPressureReading, LikertSurvey } from '../types/models';

const KEYS = {
  readings: 'bp.readings.v1',
  survey: 'ux.survey.v1',
  settings: 'app.settings.v1',
} as const;

const defaultSettings: AppSettings = { weeklyGoal: 7 };

/** Alinea nivel y texto con la clasificación actual (corrige etiquetas viejas guardadas en el dispositivo). */
function hydrateReadingRiskFields(items: BloodPressureReading[]): BloodPressureReading[] {
  return items.map((r) => {
    const c = classifyBloodPressure(r.systolic, r.diastolic);
    return { ...r, riskLevel: c.level, riskLabel: c.label };
  });
}

export async function loadReadings(): Promise<BloodPressureReading[]> {
  const raw = await AsyncStorage.getItem(KEYS.readings);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    const list = Array.isArray(parsed) ? (parsed as BloodPressureReading[]) : [];
    const next = hydrateReadingRiskFields(list);
    const changed = next.some(
      (r, i) =>
        r.riskLabel !== list[i]?.riskLabel || r.riskLevel !== list[i]?.riskLevel,
    );
    if (changed && next.length > 0) {
      await AsyncStorage.setItem(KEYS.readings, JSON.stringify(next));
    }
    return next;
  } catch {
    return [];
  }
}

export async function saveReadings(items: BloodPressureReading[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.readings, JSON.stringify(items));
}

export async function loadSurvey(): Promise<LikertSurvey | null> {
  const raw = await AsyncStorage.getItem(KEYS.survey);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as LikertSurvey;
  } catch {
    return null;
  }
}

export async function saveSurvey(survey: LikertSurvey): Promise<void> {
  await AsyncStorage.setItem(KEYS.survey, JSON.stringify(survey));
}

export async function loadSettings(): Promise<AppSettings> {
  const raw = await AsyncStorage.getItem(KEYS.settings);
  if (!raw) return defaultSettings;
  try {
    const parsed = JSON.parse(raw) as AppSettings;
    return { ...defaultSettings, ...parsed };
  } catch {
    return defaultSettings;
  }
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await AsyncStorage.setItem(KEYS.settings, JSON.stringify(settings));
}
