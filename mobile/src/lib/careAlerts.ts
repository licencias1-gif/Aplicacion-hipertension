import AsyncStorage from '@react-native-async-storage/async-storage';

import { getDemoAccountByEmail } from '../auth/demoAccounts';
import type { RiskLevel } from '../types/models';
import { buildHypertensionAlertMessages, isHypertensionAlertLevel } from './hypertensionAlertCopy';

const KEY = 'care.alerts.v1';

export type CareAlertSeverity = 'watch' | 'attention' | 'urgent' | 'emergency';

export type CareAlert = {
  id: string;
  createdAt: string;
  patientUserId: string;
  patientGivenName: string;
  tutorUserId: string;
  tutorGivenName: string;
  readingId: string;
  systolic: number;
  diastolic: number;
  riskLevel: RiskLevel;
  severity: CareAlertSeverity;
  title: string;
  messageForPatient: string;
  messageForTutor: string;
  seenByPatient: boolean;
  seenByTutor: boolean;
};

function severityFromTier(tier: string): CareAlertSeverity {
  switch (tier) {
    case 'elevated':
      return 'watch';
    case 'stage1':
      return 'attention';
    case 'stage2':
      return 'urgent';
    case 'crisis':
      return 'emergency';
    default:
      return 'watch';
  }
}

export async function loadCareAlerts(): Promise<CareAlert[]> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as CareAlert[]) : [];
  } catch {
    return [];
  }
}

export async function saveCareAlerts(items: CareAlert[]): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(items.slice(0, 100)));
}

export async function appendCareAlert(alert: CareAlert): Promise<CareAlert[]> {
  const all = await loadCareAlerts();
  const next = [alert, ...all].slice(0, 100);
  await saveCareAlerts(next);
  return next;
}

export async function markAlertSeenByPatient(alertId: string): Promise<void> {
  const all = await loadCareAlerts();
  const next = all.map((a) => (a.id === alertId ? { ...a, seenByPatient: true } : a));
  await saveCareAlerts(next);
}

export async function markAlertSeenByTutor(alertId: string): Promise<void> {
  const all = await loadCareAlerts();
  const next = all.map((a) => (a.id === alertId ? { ...a, seenByTutor: true } : a));
  await saveCareAlerts(next);
}

export function filterAlertsForPatient(userId: string, alerts: CareAlert[]): CareAlert[] {
  return alerts.filter((a) => a.patientUserId === userId);
}

export function filterAlertsForTutor(userId: string, alerts: CareAlert[]): CareAlert[] {
  return alerts.filter((a) => a.tutorUserId === userId);
}

/**
 * Crea alerta compartida paciente–tutor cuando la lectura entra en rangos hipertensivos (demo local).
 */
export async function createHypertensionCareAlert(params: {
  patientEmail: string;
  readingId: string;
  systolic: number;
  diastolic: number;
  riskLevel: RiskLevel;
}): Promise<CareAlert | null> {
  const { patientEmail, readingId, systolic, diastolic, riskLevel } = params;
  if (!isHypertensionAlertLevel(riskLevel)) return null;

  const patientAcc = getDemoAccountByEmail(patientEmail);
  if (!patientAcc || patientAcc.role !== 'patient') return null;

  const tutorEmail = patientAcc.linkedTutorEmail ?? 'tutor@demo.local';
  const tutorAcc = getDemoAccountByEmail(tutorEmail);
  if (!tutorAcc || tutorAcc.role !== 'tutor') return null;

  const copy = buildHypertensionAlertMessages(
    riskLevel,
    patientAcc.givenName,
    tutorAcc.givenName,
    readingId,
  );
  if (!copy) return null;

  const alert: CareAlert = {
    id: `ca-${readingId}`,
    createdAt: new Date().toISOString(),
    patientUserId: patientAcc.userId,
    patientGivenName: patientAcc.givenName,
    tutorUserId: tutorAcc.userId,
    tutorGivenName: tutorAcc.givenName,
    readingId,
    systolic,
    diastolic,
    riskLevel,
    severity: severityFromTier(copy.tier),
    title: copy.title,
    messageForPatient: copy.forPatient,
    messageForTutor: copy.forTutor,
    seenByPatient: false,
    seenByTutor: false,
  };

  await appendCareAlert(alert);
  return alert;
}
