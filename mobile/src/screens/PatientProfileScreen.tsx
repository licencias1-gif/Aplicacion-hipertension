import * as Clipboard from 'expo-clipboard';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Card } from '../components/ui/Card';
import { ElegantScreenShell } from '../components/ui/ElegantScreenShell';
import { Field } from '../components/ui/Field';
import { PrimaryButton } from '../components/ui/PrimaryButton';
import { ResponsiveContainer } from '../components/ui/ResponsiveContainer';
import { useAuth } from '../context/AuthContext';
import { loadPatientProfile, savePatientProfile } from '../lib/patientProfileStorage';
import { loadReadings } from '../lib/storage';
import { latestReading } from '../lib/monitorAnalytics';
import { comfort } from '../theme/comfort';
import { elegant } from '../theme/elegant';
import { theme } from '../theme';
import type {
  AdherenceLevel,
  HomeMeasureFrequency,
  PatientProfile,
  PatientProfileDraft,
  PatientProfileSymptom,
  PatientSex,
  SaltLevel,
  StressLevel,
  TreatmentType,
} from '../types/patientProfile';
import {
  emptyDraft,
  finalizeMandatoryDraft,
  mergeLoadedIntoDraft,
  mergeOptionalIntoSaved,
  validateMandatoryStep1,
  validateMandatoryStep2,
  validateMandatoryStep3,
} from '../types/patientProfile';

type Phase = 'm1' | 'm2' | 'm3' | 'optional' | 'main';

function Chip({
  label,
  on,
  onPress,
}: {
  label: string;
  on: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={comfort.hitSlop}
      accessibilityRole="button"
      style={[styles.chip, on && styles.chipOn]}
    >
      <Text style={[styles.chipText, on && styles.chipTextOn]}>{label}</Text>
    </Pressable>
  );
}

function SectionTitle({ children }: { children: string }) {
  return <Text style={styles.sectionTitle}>{children}</Text>;
}

function sexLabel(s: PatientSex): string {
  switch (s) {
    case 'female':
      return 'Femenino';
    case 'male':
      return 'Masculino';
    case 'other':
      return 'Otro';
    default:
      return 'Prefiero no decir';
  }
}

export function PatientProfileScreen() {
  const { session } = useAuth();
  const [phase, setPhase] = useState<Phase>('m1');
  const [saved, setSaved] = useState<PatientProfile | null>(null);
  const [draft, setDraft] = useState<PatientProfileDraft | null>(null);
  const [lastReadingLine, setLastReadingLine] = useState<string>('—');

  const reload = useCallback(async () => {
    if (!session) return;
    const p = await loadPatientProfile(session.userId);
    const readings = await loadReadings();
    const last = latestReading(readings);
    setLastReadingLine(
      last
        ? `${last.systolic}/${last.diastolic} mmHg · ${new Date(last.createdAt).toLocaleString()}`
        : 'Aún no hay mediciones en Monitoreo.',
    );
    setSaved(p);
    const d = p ? mergeLoadedIntoDraft(p, session) : emptyDraft(session);
    setDraft(d);
    setPhase(p?.mandatoryCompletedAt ? 'main' : 'm1');
  }, [session]);

  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload]),
  );

  const updateDraft = (patch: Partial<PatientProfileDraft>) => {
    setDraft((prev) => (prev ? { ...prev, ...patch } : prev));
  };

  const copyId = async () => {
    if (!session) return;
    await Clipboard.setStringAsync(session.userId);
    Alert.alert('Copiado', 'El identificador se copió al portapapeles.');
  };

  if (!session || !draft) return null;

  const goNextM1 = () => {
    const err = validateMandatoryStep1(draft);
    if (err) {
      Alert.alert('Falta información', err);
      return;
    }
    setPhase('m2');
  };

  const goNextM2 = () => {
    const err = validateMandatoryStep2(draft);
    if (err) {
      Alert.alert('Falta información', err);
      return;
    }
    setPhase('m3');
  };

  const finishMandatory = () => {
    const err = validateMandatoryStep3(draft);
    if (err) {
      Alert.alert('Consentimiento', err);
      return;
    }
    const next = finalizeMandatoryDraft(draft);
    void savePatientProfile(next).then(() => {
      setSaved(next);
      setDraft(mergeLoadedIntoDraft(next, session));
      setPhase('optional');
    });
  };

  const skipOptional = () => {
    if (!saved) return;
    void savePatientProfile(saved).then(() => {
      setPhase('main');
      Alert.alert('Perfil listo', 'Puede completar los datos opcionales cuando quiera desde esta misma pantalla.');
    });
  };

  const saveOptional = () => {
    if (!saved) return;
    const next = mergeOptionalIntoSaved(saved, draft);
    void savePatientProfile(next).then(() => {
      setSaved(next);
      setDraft(mergeLoadedIntoDraft(next, session));
      setPhase('main');
      Alert.alert('Guardado', 'Los datos opcionales se actualizaron.');
    });
  };

  const restartMandatory = () => {
    setPhase('m1');
  };

  return (
    <ElegantScreenShell edges={['top', 'bottom']}>
      <ResponsiveContainer style={styles.rc}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.hero}>Perfil de salud</Text>
          <Text style={styles.sub}>
            Primero complete los datos obligatorios. Luego podrá omitir o completar el resto con calma.
          </Text>

          {phase === 'm1' ? (
            <Card tone="elegant">
              <SectionTitle>Paso 1 de 3 · Datos personales (obligatorio)</SectionTitle>
              <Field
                tone="elegant"
                label="Nombre completo"
                value={draft.fullName ?? ''}
                onChangeText={(t) => updateDraft({ fullName: t })}
                placeholder="Como figura en su documento"
              />
              <Text style={styles.roLabel}>Correo (sesión actual)</Text>
              <Text style={styles.roVal}>{session.email}</Text>
              <Field
                tone="elegant"
                label="Edad (años)"
                value={draft.age ? String(draft.age) : ''}
                onChangeText={(t) => updateDraft({ age: Number(t.replace(/\D/g, '')) || 0 })}
                keyboardType="numeric"
                placeholder="Ej. 68"
              />
              <Text style={styles.fieldLabel}>Sexo</Text>
              <View style={styles.chipRow}>
                {(['female', 'male', 'other', 'prefer_not'] as const).map((s) => (
                  <Chip
                    key={s}
                    label={sexLabel(s)}
                    on={draft.sex === s}
                    onPress={() => updateDraft({ sex: s })}
                  />
                ))}
              </View>
              <Field
                tone="elegant"
                label="Peso (kg)"
                value={draft.weightKg ? String(draft.weightKg) : ''}
                onChangeText={(t) => {
                  const n = parseFloat(t.replace(',', '.'));
                  updateDraft({ weightKg: Number.isFinite(n) ? n : 0 });
                }}
                keyboardType="numeric"
                placeholder="Ej. 72"
              />
              <Field
                tone="elegant"
                label="Estatura (cm)"
                value={draft.heightCm ? String(draft.heightCm) : ''}
                onChangeText={(t) => updateDraft({ heightCm: Number(t.replace(/\D/g, '')) || 0 })}
                keyboardType="numeric"
                placeholder="Ej. 162"
              />
              <PrimaryButton variant="elegantSoft" onPress={goNextM1}>
                Siguiente
              </PrimaryButton>
            </Card>
          ) : null}

          {phase === 'm2' ? (
            <Card tone="elegant">
              <SectionTitle>Paso 2 de 3 · Hipertensión y tratamiento (obligatorio)</SectionTitle>
              <Text style={styles.fieldLabel}>¿Le han diagnosticado hipertensión arterial?</Text>
              <View style={styles.chipRow}>
                <Chip
                  label="Sí"
                  on={draft.hypertensionDiagnosed === true}
                  onPress={() => updateDraft({ hypertensionDiagnosed: true })}
                />
                <Chip
                  label="No"
                  on={draft.hypertensionDiagnosed === false}
                  onPress={() => updateDraft({ hypertensionDiagnosed: false, timeSinceDiagnosis: '' })}
                />
              </View>
              {draft.hypertensionDiagnosed ? (
                <Field
                  tone="elegant"
                  label="Tiempo aproximado desde el diagnóstico"
                  value={draft.timeSinceDiagnosis ?? ''}
                  onChangeText={(t) => updateDraft({ timeSinceDiagnosis: t })}
                  placeholder="Ej. 5 años, o desde 2020"
                />
              ) : null}
              <Text style={styles.fieldLabel}>¿Tiene tratamiento actual para la presión o indicaciones médicas?</Text>
              <View style={styles.chipRow}>
                <Chip
                  label="Sí"
                  on={draft.onTreatment === true}
                  onPress={() => updateDraft({ onTreatment: true })}
                />
                <Chip
                  label="No"
                  on={draft.onTreatment === false}
                  onPress={() => updateDraft({ onTreatment: false, treatmentType: '' })}
                />
              </View>
              {draft.onTreatment ? (
                <>
                  <Text style={styles.fieldLabel}>Tipo de tratamiento</Text>
                  <View style={styles.chipRow}>
                    {(
                      [
                        ['medication', 'Medicación'],
                        ['lifestyle', 'Estilo de vida'],
                        ['both', 'Ambos'],
                      ] as const
                    ).map(([v, label]) => (
                      <Chip
                        key={v}
                        label={label}
                        on={draft.treatmentType === v}
                        onPress={() => updateDraft({ treatmentType: v as TreatmentType })}
                      />
                    ))}
                  </View>
                </>
              ) : null}
              <Text style={styles.fieldLabel}>¿Toma medicamentos para la presión arterial?</Text>
              <View style={styles.chipRow}>
                <Chip
                  label="Sí"
                  on={draft.takesBpMeds === true}
                  onPress={() => updateDraft({ takesBpMeds: true })}
                />
                <Chip
                  label="No"
                  on={draft.takesBpMeds === false}
                  onPress={() => updateDraft({ takesBpMeds: false })}
                />
              </View>
              <View style={styles.rowNav}>
                <PrimaryButton variant="elegantOutline" onPress={() => setPhase('m1')}>
                  Atrás
                </PrimaryButton>
                <PrimaryButton variant="elegantSoft" onPress={goNextM2}>
                  Siguiente
                </PrimaryButton>
              </View>
            </Card>
          ) : null}

          {phase === 'm3' ? (
            <Card tone="elegant">
              <SectionTitle>Paso 3 de 3 · Consentimientos (obligatorio)</SectionTitle>
              <Text style={styles.para}>
                Para esta demostración en el dispositivo, se guardan sus respuestas de forma local. Debe aceptar el
                tratamiento de datos para continuar.
              </Text>
              <Text style={styles.fieldLabel}>Acepto el tratamiento de datos personales según el marco legal de la app</Text>
              <View style={styles.chipRow}>
                <Chip
                  label="Sí, acepto"
                  on={draft.dataTreatmentAccepted === true}
                  onPress={() => updateDraft({ dataTreatmentAccepted: true })}
                />
                <Chip
                  label="No"
                  on={draft.dataTreatmentAccepted === false}
                  onPress={() => updateDraft({ dataTreatmentAccepted: false })}
                />
              </View>
              <Text style={styles.fieldLabel}>¿Autoriza el uso de sus datos para análisis asistido (IA) en estudios agregados?</Text>
              <View style={styles.chipRow}>
                <Chip
                  label="Sí"
                  on={draft.iaUseAccepted === true}
                  onPress={() => updateDraft({ iaUseAccepted: true })}
                />
                <Chip
                  label="No"
                  on={draft.iaUseAccepted === false}
                  onPress={() => updateDraft({ iaUseAccepted: false })}
                />
              </View>
              <Text style={styles.hintSmall}>
                La fecha de aceptación del tratamiento de datos se registrará automáticamente al guardar.
              </Text>
              <View style={styles.rowNav}>
                <PrimaryButton variant="elegantOutline" onPress={() => setPhase('m2')}>
                  Atrás
                </PrimaryButton>
                <PrimaryButton variant="elegantSoft" onPress={finishMandatory}>
                  Guardar obligatorios
                </PrimaryButton>
              </View>
            </Card>
          ) : null}

          {phase === 'optional' ? (
            <Card tone="elegant">
              <SectionTitle>Datos opcionales</SectionTitle>
              <Text style={styles.para}>
                Todo este bloque es voluntario. Puede saltarlo ahora y completarlo más tarde desde el perfil.
              </Text>
              <OptionalFields draft={draft} updateDraft={updateDraft} />
              <View style={styles.stackGap}>
                <PrimaryButton variant="elegantSoft" onPress={saveOptional}>
                  Guardar opcionales
                </PrimaryButton>
                <PrimaryButton variant="elegantOutline" onPress={skipOptional}>
                  Omitir por ahora
                </PrimaryButton>
              </View>
            </Card>
          ) : null}

          {phase === 'main' && saved ? (
            <>
              <Card tone="elegant">
                <SectionTitle>Su perfil</SectionTitle>
                <Text style={styles.summaryLine}>
                  <Text style={styles.summaryK}>Nombre: </Text>
                  {saved.fullName}
                </Text>
                <Text style={styles.summaryLine}>
                  <Text style={styles.summaryK}>Correo: </Text>
                  {saved.email}
                </Text>
                <Text style={styles.summaryLine}>
                  <Text style={styles.summaryK}>Edad / sexo: </Text>
                  {saved.age} años · {sexLabel(saved.sex)}
                </Text>
                <Text style={styles.summaryLine}>
                  <Text style={styles.summaryK}>Peso / talla: </Text>
                  {saved.weightKg} kg · {saved.heightCm} cm
                </Text>
                <Text style={styles.summaryLine}>
                  <Text style={styles.summaryK}>Hipertensión: </Text>
                  {saved.hypertensionDiagnosed ? `Sí (${saved.timeSinceDiagnosis})` : 'No'}
                </Text>
                <Text style={styles.summaryLine}>
                  <Text style={styles.summaryK}>Tratamiento: </Text>
                  {saved.onTreatment
                    ? saved.treatmentType === 'medication'
                      ? 'Medicación'
                      : saved.treatmentType === 'lifestyle'
                        ? 'Estilo de vida'
                        : 'Medicación y estilo de vida'
                    : 'No'}
                </Text>
                <Text style={styles.summaryLine}>
                  <Text style={styles.summaryK}>Medicamentos para PA: </Text>
                  {saved.takesBpMeds ? 'Sí' : 'No'}
                </Text>
                <Text style={styles.summaryLine}>
                  <Text style={styles.summaryK}>Datos / IA: </Text>
                  Tratamiento aceptado · IA {saved.iaUseAccepted ? 'autorizada' : 'no autorizada'}
                </Text>
                <Text style={styles.summaryLine}>
                  <Text style={styles.summaryK}>Aceptación registrada: </Text>
                  {saved.dataAcceptanceDate
                    ? new Date(saved.dataAcceptanceDate).toLocaleString()
                    : '—'}
                </Text>
                <Text style={styles.summaryLine}>
                  <Text style={styles.summaryK}>Última medición registrada (Monitoreo): </Text>
                  {lastReadingLine}
                </Text>
                <PrimaryButton variant="elegantOutline" onPress={restartMandatory}>
                  Volver a editar obligatorios
                </PrimaryButton>
              </Card>

              <Card tone="elegant">
                <SectionTitle>Completar datos opcionales</SectionTitle>
                <OptionalFields draft={draft} updateDraft={updateDraft} />
                <PrimaryButton variant="elegantSoft" onPress={saveOptional}>
                  Guardar cambios opcionales
                </PrimaryButton>
              </Card>

              <Card tone="elegant">
                <SectionTitle>Conexión con su tutor</SectionTitle>
                <Text style={styles.para}>
                  Comparta solo este identificador con quien le acompaña en el estudio. No aparece en otras pantallas
                  de la app.
                </Text>
                <Text style={styles.idBox} selectable>
                  {session.userId}
                </Text>
                <PrimaryButton variant="elegantOutline" onPress={() => void copyId()}>
                  Copiar identificador
                </PrimaryButton>
              </Card>
            </>
          ) : null}
        </ScrollView>
      </ResponsiveContainer>
    </ElegantScreenShell>
  );
}

function OptionalFields({
  draft,
  updateDraft,
}: {
  draft: PatientProfileDraft;
  updateDraft: (p: Partial<PatientProfileDraft>) => void;
}) {
  const sym = draft.symptoms ?? [];
  const toggleSymptom = (s: PatientProfileSymptom) => {
    if (s === 'none') {
      updateDraft({ symptoms: ['none'] });
      return;
    }
    const withoutNone = sym.filter((x) => x !== 'none');
    const has = withoutNone.includes(s);
    const next = has ? withoutNone.filter((x) => x !== s) : [...withoutNone, s];
    updateDraft({ symptoms: next.length ? next : undefined });
  };

  return (
    <>
      <Field
        tone="elegant"
        label="Horarios aproximados de toma de medicación"
        value={draft.medScheduleNotes ?? ''}
        onChangeText={(t) => updateDraft({ medScheduleNotes: t })}
        placeholder="Ej. mañana 8 h, noche 21 h"
        multiline
      />
      <Text style={styles.fieldLabel}>Adherencia percibida a la medicación</Text>
      <View style={styles.chipRow}>
        {(
          [
            ['high', 'Alta'],
            ['medium', 'Media'],
            ['low', 'Baja'],
          ] as const
        ).map(([v, label]) => (
          <Chip
            key={v}
            label={label}
            on={draft.adherencePerceived === v}
            onPress={() => updateDraft({ adherencePerceived: v as AdherenceLevel })}
          />
        ))}
      </View>
      <Text style={styles.fieldLabel}>Consumo de sal</Text>
      <View style={styles.chipRow}>
        {(
          [
            ['low', 'Bajo'],
            ['medium', 'Medio'],
            ['high', 'Alto'],
          ] as const
        ).map(([v, label]) => (
          <Chip
            key={v}
            label={label}
            on={draft.saltConsumption === v}
            onPress={() => updateDraft({ saltConsumption: v as SaltLevel })}
          />
        ))}
      </View>
      <Field
        tone="elegant"
        label="Actividad física (frecuencia semanal)"
        value={draft.weeklyActivity ?? ''}
        onChangeText={(t) => updateDraft({ weeklyActivity: t })}
        placeholder="Ej. caminar 4 días por semana"
      />
      <Text style={styles.fieldLabel}>Consumo de alcohol</Text>
      <View style={styles.chipRow}>
        <Chip
          label="Sí"
          on={draft.alcohol === true}
          onPress={() => updateDraft({ alcohol: true })}
        />
        <Chip
          label="No"
          on={draft.alcohol === false}
          onPress={() => updateDraft({ alcohol: false })}
        />
      </View>
      <Text style={styles.fieldLabel}>Tabaquismo</Text>
      <View style={styles.chipRow}>
        <Chip
          label="Sí"
          on={draft.smoking === true}
          onPress={() => updateDraft({ smoking: true })}
        />
        <Chip
          label="No"
          on={draft.smoking === false}
          onPress={() => updateDraft({ smoking: false })}
        />
      </View>
      <Text style={styles.fieldLabel}>Nivel de estrés</Text>
      <View style={styles.chipRow}>
        {(
          [
            ['low', 'Bajo'],
            ['medium', 'Medio'],
            ['high', 'Alto'],
          ] as const
        ).map(([v, label]) => (
          <Chip
            key={v}
            label={label}
            on={draft.stressLevel === v}
            onPress={() => updateDraft({ stressLevel: v as StressLevel })}
          />
        ))}
      </View>
      <Field
        tone="elegant"
        label="Horas de sueño promedio"
        value={draft.avgSleepHours != null ? String(draft.avgSleepHours) : ''}
        onChangeText={(t) => {
          const n = parseFloat(t.replace(',', '.'));
          updateDraft({ avgSleepHours: Number.isFinite(n) ? n : undefined });
        }}
        keyboardType="numeric"
        placeholder="Ej. 6.5"
      />
      <Field
        tone="elegant"
        label="Presión arterial habitual (como la percibe o le han dicho)"
        value={draft.usualBpNotes ?? ''}
        onChangeText={(t) => updateDraft({ usualBpNotes: t })}
        placeholder="Ej. suele estar alrededor de 130/80"
        multiline
      />
      <Text style={styles.fieldLabel}>Frecuencia con la que se mide en casa</Text>
      <View style={styles.chipRow}>
        {(
          [
            ['daily', 'Diaria'],
            ['weekly', 'Semanal'],
            ['occasional', 'Ocasional'],
          ] as const
        ).map(([v, label]) => (
          <Chip
            key={v}
            label={label}
            on={draft.measurementFrequency === v}
            onPress={() => updateDraft({ measurementFrequency: v as HomeMeasureFrequency })}
          />
        ))}
      </View>
      <Field
        tone="elegant"
        label="Hora habitual de medición"
        value={draft.usualMeasurementTime ?? ''}
        onChangeText={(t) => updateDraft({ usualMeasurementTime: t })}
        placeholder="Ej. 7:30 a. m."
      />
      <Text style={styles.fieldLabel}>Diabetes</Text>
      <View style={styles.chipRow}>
        <Chip
          label="Sí"
          on={draft.diabetes === true}
          onPress={() => updateDraft({ diabetes: true })}
        />
        <Chip
          label="No"
          on={draft.diabetes === false}
          onPress={() => updateDraft({ diabetes: false })}
        />
      </View>
      <Text style={styles.fieldLabel}>Enfermedad renal</Text>
      <View style={styles.chipRow}>
        <Chip
          label="Sí"
          on={draft.kidneyDisease === true}
          onPress={() => updateDraft({ kidneyDisease: true })}
        />
        <Chip
          label="No"
          on={draft.kidneyDisease === false}
          onPress={() => updateDraft({ kidneyDisease: false })}
        />
      </View>
      <Text style={styles.fieldLabel}>Sobrepeso u obesidad (autorreferido)</Text>
      <View style={styles.chipRow}>
        <Chip
          label="Sí"
          on={draft.overweightObese === true}
          onPress={() => updateDraft({ overweightObese: true })}
        />
        <Chip
          label="No"
          on={draft.overweightObese === false}
          onPress={() => updateDraft({ overweightObese: false })}
        />
      </View>
      <Text style={styles.fieldLabel}>Síntomas habituales (puede elegir varios)</Text>
      <View style={styles.chipRow}>
        <Chip
          label="Dolor de cabeza"
          on={sym.includes('headache')}
          onPress={() => toggleSymptom('headache')}
        />
        <Chip
          label="Mareo"
          on={sym.includes('dizziness')}
          onPress={() => toggleSymptom('dizziness')}
        />
        <Chip
          label="Palpitaciones"
          on={sym.includes('palpitations')}
          onPress={() => toggleSymptom('palpitations')}
        />
        <Chip
          label="Ninguno"
          on={sym.includes('none')}
          onPress={() => toggleSymptom('none')}
        />
      </View>
      <Field
        tone="elegant"
        label="Frecuencia de registro de presión en la app"
        value={draft.appRegisterFrequency ?? ''}
        onChangeText={(t) => updateDraft({ appRegisterFrequency: t })}
        placeholder="Ej. cada vez que me acuerdo, una vez al día"
      />
      <Text style={styles.fieldLabel}>Activar recordatorios de medición</Text>
      <View style={styles.chipRow}>
        <Chip
          label="Sí"
          on={draft.remindersEnabled === true}
          onPress={() => updateDraft({ remindersEnabled: true })}
        />
        <Chip
          label="No"
          on={draft.remindersEnabled === false}
          onPress={() => updateDraft({ remindersEnabled: false })}
        />
      </View>
      <Field
        tone="elegant"
        label="Horarios de medición sugeridos"
        value={draft.suggestedMeasureTimes ?? ''}
        onChangeText={(t) => updateDraft({ suggestedMeasureTimes: t })}
        placeholder="Ej. al despertar y antes de dormir"
        multiline
      />
    </>
  );
}

const styles = StyleSheet.create({
  rc: { flex: 1 },
  scroll: { flex: 1 },
  content: {
    paddingTop: theme.space.md,
    paddingBottom: 48,
    gap: comfort.stackGap,
  },
  hero: {
    fontSize: 26,
    fontWeight: '600',
    color: elegant.text,
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  sub: {
    fontSize: 16,
    lineHeight: 24,
    color: elegant.textSoft,
    textAlign: 'center',
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: elegant.text,
    marginBottom: 12,
  },
  fieldLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: elegant.textSoft,
    marginBottom: 8,
    marginTop: 4,
  },
  para: {
    fontSize: 16,
    lineHeight: 24,
    color: elegant.textSoft,
    marginBottom: 12,
  },
  hintSmall: {
    fontSize: 14,
    lineHeight: 20,
    color: elegant.muted,
    marginTop: 8,
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 8 },
  chip: {
    minHeight: comfort.minTouch,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 999,
    backgroundColor: elegant.surface,
    borderWidth: 1,
    borderColor: elegant.line,
  },
  chipOn: {
    backgroundColor: 'rgba(232,197,71,0.12)',
    borderColor: elegant.gold,
  },
  chipText: { fontSize: 15, fontWeight: '700', color: elegant.muted },
  chipTextOn: { color: elegant.gold, fontWeight: '800' },
  rowNav: { flexDirection: 'row', gap: 12, marginTop: 16, flexWrap: 'wrap' },
  stackGap: { gap: 12, marginTop: 8 },
  roLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: elegant.textSoft,
    marginBottom: 4,
  },
  roVal: { fontSize: 17, color: elegant.text, marginBottom: 12 },
  summaryLine: { fontSize: 16, lineHeight: 24, color: elegant.text, marginBottom: 8 },
  summaryK: { fontWeight: '800', color: elegant.muted },
  idBox: {
    fontSize: 18,
    fontWeight: '700',
    color: elegant.gold,
    letterSpacing: 1,
    padding: 16,
    borderRadius: theme.radius.md,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: elegant.line,
    marginBottom: 12,
    textAlign: 'center',
  },
});
