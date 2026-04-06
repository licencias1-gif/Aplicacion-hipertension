/** Perfil clínico-hábitos del paciente (hipertensión). Demo local; futuro API. */

export type PatientSex = 'female' | 'male' | 'other' | 'prefer_not';

export type SaltLevel = 'low' | 'medium' | 'high';
export type StressLevel = 'low' | 'medium' | 'high';
export type AdherenceLevel = 'high' | 'medium' | 'low';
export type HomeMeasureFrequency = 'daily' | 'weekly' | 'occasional';

export type TreatmentType = 'medication' | 'lifestyle' | 'both';

/** Síntomas habituales (perfil); distintos de síntomas por medición. */
export type PatientProfileSymptom = 'headache' | 'dizziness' | 'palpitations' | 'none';

export type PatientProfile = {
  schemaVersion: 1;
  userId: string;
  email: string;
  updatedAt: string;
  /** Perfil mínimo guardado (obligatorios completos). */
  mandatoryCompletedAt?: string;

  fullName: string;
  age: number;
  sex: PatientSex;
  weightKg: number;
  heightCm: number;

  hypertensionDiagnosed: boolean;
  /** Obligatorio si hypertensionDiagnosed. */
  timeSinceDiagnosis: string;
  onTreatment: boolean;
  /** Obligatorio si onTreatment. */
  treatmentType: TreatmentType | '';
  takesBpMeds: boolean;

  dataTreatmentAccepted: boolean;
  iaUseAccepted: boolean;
  /** Fecha ISO al aceptar tratamiento de datos (obligatorio si dataTreatmentAccepted). */
  dataAcceptanceDate: string;

  medScheduleNotes?: string;
  adherencePerceived?: AdherenceLevel;
  saltConsumption?: SaltLevel;
  /** Texto libre, p. ej. «3 veces por semana». */
  weeklyActivity?: string;
  alcohol?: boolean;
  smoking?: boolean;
  stressLevel?: StressLevel;
  avgSleepHours?: number;
  usualBpNotes?: string;
  measurementFrequency?: HomeMeasureFrequency;
  usualMeasurementTime?: string;
  diabetes?: boolean;
  kidneyDisease?: boolean;
  overweightObese?: boolean;
  symptoms?: PatientProfileSymptom[];
  appRegisterFrequency?: string;
  remindersEnabled?: boolean;
  suggestedMeasureTimes?: string;
};

export type PatientProfileDraft = Partial<PatientProfile> & {
  userId: string;
  email: string;
};

export function emptyDraft(session: { userId: string; email: string; displayName: string }): PatientProfileDraft {
  return {
    userId: session.userId,
    email: session.email,
    schemaVersion: 1,
    fullName: session.displayName || '',
    age: 0,
    sex: 'prefer_not',
    weightKg: 0,
    heightCm: 0,
    hypertensionDiagnosed: false,
    timeSinceDiagnosis: '',
    onTreatment: false,
    treatmentType: '',
    takesBpMeds: false,
    dataTreatmentAccepted: false,
    iaUseAccepted: false,
    dataAcceptanceDate: '',
  };
}

export function mergeLoadedIntoDraft(
  loaded: PatientProfile,
  session: { userId: string; email: string; displayName: string },
): PatientProfileDraft {
  return { ...emptyDraft(session), ...loaded, userId: session.userId, email: session.email };
}

export function validateMandatoryStep1(d: PatientProfileDraft): string | null {
  if (!d.fullName?.trim()) return 'Escriba su nombre completo.';
  const age = Number(d.age);
  if (!Number.isFinite(age) || age < 1 || age > 120) return 'Indique una edad entre 1 y 120 años.';
  if (!d.sex) return 'Seleccione sexo.';
  const w = Number(d.weightKg);
  if (!Number.isFinite(w) || w < 2 || w > 400) return 'Indique un peso válido (kg).';
  const h = Number(d.heightCm);
  if (!Number.isFinite(h) || h < 50 || h > 250) return 'Indique una estatura válida (cm).';
  return null;
}

export function validateMandatoryStep2(d: PatientProfileDraft): string | null {
  if (d.hypertensionDiagnosed && !String(d.timeSinceDiagnosis ?? '').trim()) {
    return 'Indique el tiempo aproximado desde el diagnóstico.';
  }
  if (d.onTreatment && !d.treatmentType) {
    return 'Seleccione el tipo de tratamiento.';
  }
  return null;
}

export function validateMandatoryStep3(d: PatientProfileDraft): string | null {
  if (!d.dataTreatmentAccepted) {
    return 'Debe aceptar el tratamiento de datos para usar el perfil en esta demostración.';
  }
  return null;
}

export function finalizeMandatoryDraft(d: PatientProfileDraft): PatientProfile {
  const now = new Date().toISOString();
  return {
    schemaVersion: 1,
    userId: d.userId,
    email: d.email,
    updatedAt: now,
    mandatoryCompletedAt: now,
    fullName: String(d.fullName).trim(),
    age: Math.trunc(Number(d.age)),
    sex: d.sex ?? 'prefer_not',
    weightKg: Number(d.weightKg),
    heightCm: Number(d.heightCm),
    hypertensionDiagnosed: Boolean(d.hypertensionDiagnosed),
    timeSinceDiagnosis: d.hypertensionDiagnosed ? String(d.timeSinceDiagnosis ?? '').trim() : '',
    onTreatment: Boolean(d.onTreatment),
    treatmentType: d.onTreatment ? (d.treatmentType as TreatmentType) : '',
    takesBpMeds: Boolean(d.takesBpMeds),
    dataTreatmentAccepted: true,
    iaUseAccepted: Boolean(d.iaUseAccepted),
    dataAcceptanceDate: now,
    medScheduleNotes: d.medScheduleNotes,
    adherencePerceived: d.adherencePerceived,
    saltConsumption: d.saltConsumption,
    weeklyActivity: d.weeklyActivity,
    alcohol: d.alcohol,
    smoking: d.smoking,
    stressLevel: d.stressLevel,
    avgSleepHours: d.avgSleepHours,
    usualBpNotes: d.usualBpNotes,
    measurementFrequency: d.measurementFrequency,
    usualMeasurementTime: d.usualMeasurementTime,
    diabetes: d.diabetes,
    kidneyDisease: d.kidneyDisease,
    overweightObese: d.overweightObese,
    symptoms: d.symptoms,
    appRegisterFrequency: d.appRegisterFrequency,
    remindersEnabled: d.remindersEnabled,
    suggestedMeasureTimes: d.suggestedMeasureTimes,
  };
}

export function mergeOptionalIntoSaved(
  base: PatientProfile,
  d: PatientProfileDraft,
): PatientProfile {
  const now = new Date().toISOString();
  return {
    ...base,
    updatedAt: now,
    medScheduleNotes: d.medScheduleNotes,
    adherencePerceived: d.adherencePerceived,
    saltConsumption: d.saltConsumption,
    weeklyActivity: d.weeklyActivity,
    alcohol: d.alcohol,
    smoking: d.smoking,
    stressLevel: d.stressLevel,
    avgSleepHours: d.avgSleepHours,
    usualBpNotes: d.usualBpNotes,
    measurementFrequency: d.measurementFrequency,
    usualMeasurementTime: d.usualMeasurementTime,
    diabetes: d.diabetes,
    kidneyDisease: d.kidneyDisease,
    overweightObese: d.overweightObese,
    symptoms: d.symptoms,
    appRegisterFrequency: d.appRegisterFrequency,
    remindersEnabled: d.remindersEnabled,
    suggestedMeasureTimes: d.suggestedMeasureTimes,
  };
}
