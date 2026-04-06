import AsyncStorage from '@react-native-async-storage/async-storage';

import type { PatientProfile } from '../types/patientProfile';

const prefix = 'patient.profile.v1:';

function keyFor(userId: string): string {
  return `${prefix}${userId}`;
}

export async function loadPatientProfile(userId: string): Promise<PatientProfile | null> {
  const raw = await AsyncStorage.getItem(keyFor(userId));
  if (!raw) return null;
  try {
    const p = JSON.parse(raw) as PatientProfile;
    if (!p || p.schemaVersion !== 1 || p.userId !== userId) return null;
    return p;
  } catch {
    return null;
  }
}

export async function savePatientProfile(profile: PatientProfile): Promise<void> {
  await AsyncStorage.setItem(keyFor(profile.userId), JSON.stringify(profile));
}
