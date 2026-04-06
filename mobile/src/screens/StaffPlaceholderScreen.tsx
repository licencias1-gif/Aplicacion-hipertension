import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Card } from '../components/ui/Card';
import { ElegantScreenShell } from '../components/ui/ElegantScreenShell';
import { PrimaryButton } from '../components/ui/PrimaryButton';
import { ResponsiveContainer } from '../components/ui/ResponsiveContainer';
import { getDemoAccountByEmail } from '../auth/demoAccounts';
import { useAuth } from '../context/AuthContext';
import {
  filterAlertsForTutor,
  loadCareAlerts,
  markAlertSeenByTutor,
  type CareAlert,
  type CareAlertSeverity,
} from '../lib/careAlerts';
import { classifyBloodPressure } from '../lib/bloodPressure';
import { loadPatientProfile } from '../lib/patientProfileStorage';
import type { PatientProfile, PatientSex } from '../types/patientProfile';
import { elegant } from '../theme/elegant';
import { theme } from '../theme';

function roleTitle(role: string): string {
  if (role === 'tutor') return 'Tutor académico';
  if (role === 'doctor') return 'Profesional de salud';
  return 'Usuario';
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

function alertAccent(sev: CareAlertSeverity): string {
  switch (sev) {
    case 'watch':
      return elegant.gold;
    case 'attention':
      return '#d4a574';
    case 'urgent':
      return '#f59e0b';
    case 'emergency':
      return '#ef4444';
    default:
      return elegant.line;
  }
}

export function StaffPlaceholderScreen() {
  const { session, signOut } = useAuth();
  const [careAlerts, setCareAlerts] = useState<CareAlert[]>([]);
  const [remotePatientId, setRemotePatientId] = useState('');
  const [remoteProfile, setRemoteProfile] = useState<PatientProfile | null>(null);

  const refresh = useCallback(async () => {
    if (!session?.userId || session.role !== 'tutor') {
      setCareAlerts([]);
      return;
    }
    const all = await loadCareAlerts();
    setCareAlerts(filterAlertsForTutor(session.userId, all));
  }, [session?.userId, session?.role]);

  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh]),
  );

  if (!session) return null;

  const isTutor = session.role === 'tutor';
  const tutorAcc = isTutor ? getDemoAccountByEmail(session.email) : undefined;
  const linkedPatient =
    tutorAcc?.linkedPatientEmail != null
      ? getDemoAccountByEmail(tutorAcc.linkedPatientEmail)
      : undefined;
  const patientFirstName = linkedPatient?.givenName ?? 'su paciente';

  return (
    <ElegantScreenShell edges={['top', 'bottom']}>
      <ResponsiveContainer style={styles.rc}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.page}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.title}>{isTutor ? 'Avisos del paciente' : 'Módulo en preparación'}</Text>
          <Text style={styles.subtitle}>
            {isTutor ? (
              <>
                Cuando <Text style={styles.bold}>{patientFirstName}</Text> registra una presión alta,
                aquí aparece el aviso que también recibe en su pantalla, para que pueda acompañarla con
                calma. Los datos son demo en este dispositivo.
              </>
            ) : (
              <>
                El diseño actual prioriza el rol <Text style={styles.bold}>Paciente</Text>{' '}
                (telemonitoreo, educación y evaluación de experiencia). Los perfiles de{' '}
                <Text style={styles.bold}>tutor</Text> y <Text style={styles.bold}>médico</Text> se
                integrarán en fases siguientes (tableros, consentimientos, enlaces con EPS o red de
                salud), siempre alineados a la Resolución 2654 de 2019 y a la Ley 1581 de 2012.
              </>
            )}
          </Text>

          {isTutor ? (
            <Card tone="elegant">
              <Text style={styles.cardTitle}>Consultar perfil por identificador</Text>
              <Text style={styles.hint}>
                En esta demostración, el perfil vive en el mismo dispositivo donde el paciente lo guardó.
                Escriba el identificador que el paciente copió desde Perfil y pulse cargar.
              </Text>
              <TextInput
                value={remotePatientId}
                onChangeText={setRemotePatientId}
                placeholder="Ej. UMB-DEMO-P-001"
                placeholderTextColor={elegant.textSoft}
                autoCapitalize="characters"
                style={styles.idInput}
              />
              <PrimaryButton
                variant="elegantSoft"
                accessibilityLabel="Cargar perfil del paciente"
                onPress={async () => {
                  const id = remotePatientId.trim();
                  if (!id) {
                    Alert.alert('Identificador', 'Escriba el identificador del paciente.');
                    return;
                  }
                  const p = await loadPatientProfile(id);
                  if (!p) {
                    setRemoteProfile(null);
                    Alert.alert(
                      'Sin datos',
                      'No hay perfil guardado con ese identificador en este dispositivo. El paciente debe completar Perfil en el mismo teléfono o tableta.',
                    );
                    return;
                  }
                  setRemoteProfile(p);
                }}
              >
                Cargar perfil (demo local)
              </PrimaryButton>
              {remoteProfile ? (
                <View style={styles.remoteBlock}>
                  <Text style={styles.remoteName}>{remoteProfile.fullName}</Text>
                  <Text style={styles.remoteLine}>{remoteProfile.email}</Text>
                  <Text style={styles.remoteLine}>
                    Edad {remoteProfile.age} · {sexLabel(remoteProfile.sex)} · {remoteProfile.weightKg} kg ·{' '}
                    {remoteProfile.heightCm} cm
                  </Text>
                  <Text style={styles.remoteLine}>
                    Hipertensión: {remoteProfile.hypertensionDiagnosed ? `sí (${remoteProfile.timeSinceDiagnosis})` : 'no'}
                  </Text>
                  <Text style={styles.remoteLine}>
                    Tratamiento:{' '}
                    {remoteProfile.onTreatment
                      ? remoteProfile.treatmentType === 'medication'
                        ? 'medicación'
                        : remoteProfile.treatmentType === 'lifestyle'
                          ? 'estilo de vida'
                          : 'medicación y estilo de vida'
                      : 'no'}
                    {' · '}Medicación PA: {remoteProfile.takesBpMeds ? 'sí' : 'no'}
                  </Text>
                  <Text style={styles.remoteLine}>
                    Datos aceptados: {new Date(remoteProfile.dataAcceptanceDate).toLocaleString()} · IA:{' '}
                    {remoteProfile.iaUseAccepted ? 'sí' : 'no'}
                  </Text>
                </View>
              ) : null}
            </Card>
          ) : null}

          <Card tone="elegant">
            <Text style={styles.cardTitle}>Sesión actual</Text>
            <Text style={styles.line}>
              <Text style={styles.k}>Rol: </Text>
              {roleTitle(session.role)}
            </Text>
            <Text style={styles.line}>
              <Text style={styles.k}>Correo: </Text>
              {session.email}
            </Text>
            <Text style={styles.line}>
              <Text style={styles.k}>Nombre mostrado: </Text>
              {session.displayName}
            </Text>
          </Card>

          {isTutor ? (
            <Card tone="elegant">
              <Text style={styles.cardTitle}>Alertas por hipertensión</Text>
              <Text style={styles.hint}>
                Mensajes personalizados según la gravedad del valor. Marque «Lo leí» cuando ya lo haya
                revisado.
              </Text>
              {careAlerts.length === 0 ? (
                <Text style={styles.empty}>Por ahora no hay avisos nuevos. Cuando el paciente guarde una
                  medición alta, aparecerá aquí.</Text>
              ) : (
                careAlerts.slice(0, 12).map((a) => (
                  <View
                    key={a.id}
                    style={[styles.alertBlock, { borderLeftColor: alertAccent(a.severity) }]}
                  >
                    <Text style={styles.alertTitle}>{a.title}</Text>
                    <Text style={styles.alertMeta}>
                      {a.patientGivenName} · {new Date(a.createdAt).toLocaleString()} · {a.systolic}/
                      {a.diastolic} mmHg · {classifyBloodPressure(a.systolic, a.diastolic).label}
                    </Text>
                    <Text style={styles.alertBody}>{a.messageForTutor}</Text>
                    {a.seenByTutor ? (
                      <Text style={styles.alertSeen}>Leído</Text>
                    ) : (
                      <PrimaryButton
                        variant="elegantSoft"
                        accessibilityLabel="Marcar aviso como leído"
                        onPress={async () => {
                          await markAlertSeenByTutor(a.id);
                          setCareAlerts((prev) =>
                            prev.map((x) => (x.id === a.id ? { ...x, seenByTutor: true } : x)),
                          );
                        }}
                      >
                        Lo leí
                      </PrimaryButton>
                    )}
                  </View>
                ))
              )}
            </Card>
          ) : null}

          <PrimaryButton
            variant="elegantOutline"
            accessibilityLabel="Cerrar sesión"
            onPress={() => void signOut()}
          >
            Cerrar sesión
          </PrimaryButton>
        </ScrollView>
      </ResponsiveContainer>
    </ElegantScreenShell>
  );
}

const styles = StyleSheet.create({
  rc: { flex: 1 },
  scroll: { flex: 1 },
  page: {
    flexGrow: 1,
    gap: theme.space.md,
    paddingTop: theme.space.sm,
    paddingBottom: theme.space.xl,
  },
  title: {
    fontSize: 28,
    fontWeight: '600',
    color: elegant.text,
    letterSpacing: 0.5,
    lineHeight: 36,
  },
  subtitle: { fontSize: 17, lineHeight: 26, color: elegant.textSoft },
  bold: { fontWeight: '800', color: elegant.text },
  cardTitle: { fontSize: 19, fontWeight: '800', marginBottom: 10, color: elegant.text },
  line: { fontSize: 17, lineHeight: 26, color: elegant.text, marginBottom: 8 },
  k: { fontWeight: '800', color: elegant.muted },
  hint: {
    fontSize: 16,
    lineHeight: 24,
    color: elegant.textSoft,
    marginBottom: 8,
  },
  empty: { fontSize: 16, lineHeight: 24, color: elegant.muted, marginTop: 4 },
  alertBlock: {
    marginTop: 14,
    paddingLeft: 14,
    borderLeftWidth: 4,
    gap: 8,
  },
  alertTitle: { fontSize: 17, fontWeight: '800', color: elegant.text, lineHeight: 24 },
  alertMeta: { fontSize: 14, lineHeight: 20, color: elegant.muted },
  alertBody: { fontSize: 16, lineHeight: 24, color: elegant.textSoft },
  alertSeen: { fontSize: 15, fontWeight: '600', color: elegant.muted, marginTop: 4 },
  idInput: {
    borderWidth: 1,
    borderColor: elegant.line,
    backgroundColor: elegant.inputBg,
    borderRadius: theme.radius.md,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 17,
    color: elegant.text,
    marginBottom: 12,
  },
  remoteBlock: { marginTop: 16, gap: 6 },
  remoteName: { fontSize: 20, fontWeight: '800', color: elegant.text, marginBottom: 4 },
  remoteLine: { fontSize: 16, lineHeight: 24, color: elegant.textSoft },
});
