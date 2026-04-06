import * as Clipboard from 'expo-clipboard';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { MonitorAnalyticsSection } from '../components/monitor/MonitorAnalyticsSection';
import { Card } from '../components/ui/Card';
import { ElegantScreenShell } from '../components/ui/ElegantScreenShell';
import { Field } from '../components/ui/Field';
import { PrimaryButton } from '../components/ui/PrimaryButton';
import { ResponsiveContainer } from '../components/ui/ResponsiveContainer';
import { RiskBadge } from '../components/ui/RiskBadge';
import { useAuth } from '../context/AuthContext';
import {
  createHypertensionCareAlert,
  filterAlertsForPatient,
  loadCareAlerts,
  markAlertSeenByPatient,
  type CareAlert,
  type CareAlertSeverity,
} from '../lib/careAlerts';
import { classifyBloodPressure } from '../lib/bloodPressure';
import { isHypertensionAlertLevel } from '../lib/hypertensionAlertCopy';
import {
  filterByDays,
  latestReading,
  pulsePressure,
  readingsSeriesFingerprint,
  sortChronological,
  type DateRangePreset,
} from '../lib/monitorAnalytics';
import { useResponsive } from '../lib/responsive';
import { ensureProgressiveDemoSeeded } from '../lib/progressiveDemoReadings';
import { loadSettings, saveReadings, saveSettings } from '../lib/storage';
import { comfort } from '../theme/comfort';
import { elegant } from '../theme/elegant';
import { theme } from '../theme';
import type { AppSettings, BloodPressureReading } from '../types/models';

const ch = elegant.chart;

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

function parsePositiveInt(raw: string): number | null {
  const n = Number(raw);
  if (!Number.isFinite(n)) return null;
  const i = Math.trunc(n);
  if (i <= 0 || i > 280) return null;
  return i;
}

export function MonitorScreen() {
  const { session } = useAuth();
  const r = useResponsive();
  const [rangePreset, setRangePreset] = useState<DateRangePreset>(30);
  const [sysText, setSysText] = useState('');
  const [diaText, setDiaText] = useState('');
  const [hrText, setHrText] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [note, setNote] = useState('');
  const [readings, setReadings] = useState<BloodPressureReading[]>([]);
  const [settings, setSettings] = useState<AppSettings>({ weeklyGoal: 7 });
  const [careAlerts, setCareAlerts] = useState<CareAlert[]>([]);

  const chartWidth = Math.floor(
    Math.max(260, r.maxContentWidth - 2 * r.insetX - 2 * theme.space.md),
  );

  const filteredForCharts = useMemo(
    () => filterByDays(readings, rangePreset),
    [readings, rangePreset],
  );

  const readingsDataSignature = useMemo(
    () => readingsSeriesFingerprint(readings),
    [readings],
  );

  const hero = useMemo(() => latestReading(readings), [readings]);

  const refresh = useCallback(async () => {
    const [items, s] = await Promise.all([ensureProgressiveDemoSeeded(), loadSettings()]);
    setReadings(items.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)));
    setSettings(s);
    if (session?.userId) {
      const all = await loadCareAlerts();
      setCareAlerts(filterAlertsForPatient(session.userId, all));
    } else {
      setCareAlerts([]);
    }
  }, [session?.userId]);

  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh]),
  );

  const parsedSys = useMemo(() => parsePositiveInt(sysText), [sysText]);
  const parsedDia = useMemo(() => parsePositiveInt(diaText), [diaText]);

  const live = useMemo(() => {
    if (parsedSys === null || parsedDia === null) {
      return classifyBloodPressure(Number.NaN, Number.NaN);
    }
    return classifyBloodPressure(parsedSys, parsedDia);
  }, [parsedSys, parsedDia]);

  const weekCount = useMemo(() => {
    const now = new Date();
    const start = new Date(now);
    start.setDate(now.getDate() - 6);
    start.setHours(0, 0, 0, 0);
    return readings.filter((r) => new Date(r.createdAt) >= start).length;
  }, [readings]);

  const goalProgress = Math.min(1, weekCount / Math.max(1, settings.weeklyGoal));

  const saveMeasurement = async () => {
    const sys = parsedSys;
    const dia = parsedDia;
    if (sys === null || dia === null) {
      Alert.alert('Datos incompletos', 'Ingresa presión sistólica y diastólica válidas.');
      return;
    }
    const hrRaw = hrText.trim() ? Number(hrText) : undefined;
    const hr =
      hrRaw !== undefined && Number.isFinite(hrRaw) && hrRaw > 30 && hrRaw < 240
        ? Math.trunc(hrRaw)
        : undefined;

    const classified = classifyBloodPressure(sys, dia);
    const item: BloodPressureReading = {
      id: `${Date.now()}`,
      createdAt: new Date().toISOString(),
      systolic: sys,
      diastolic: dia,
      heartRate: hr,
      symptoms: symptoms.trim() || undefined,
      note: note.trim() || undefined,
      riskLevel: classified.level,
      riskLabel: classified.label,
    };

    const next = [item, ...readings].slice(0, 200);
    setReadings(next);
    await saveReadings(next);
    setSysText('');
    setDiaText('');
    setHrText('');
    setSymptoms('');
    setNote('');

    let createdAlert: CareAlert | null = null;
    if (session && isHypertensionAlertLevel(classified.level)) {
      createdAlert = await createHypertensionCareAlert({
        patientEmail: session.email,
        readingId: item.id,
        systolic: sys,
        diastolic: dia,
        riskLevel: classified.level,
      });
      const all = await loadCareAlerts();
      setCareAlerts(filterAlertsForPatient(session.userId, all));
    }

    if (createdAlert) {
      const tutorLine = `\n\nTu tutor (${createdAlert.tutorGivenName}) también recibió un aviso en su sesión para acompañarte.`;
      if (classified.level === 'crisis') {
        Alert.alert(
          createdAlert.title,
          `${createdAlert.messageForPatient}\n\n${classified.detail}\n\nSi tiene síntomas graves (dolor de pecho, mucha falta de aire, confusión, etc.), busque urgencias. Esta app no sustituye la valoración médica.${tutorLine}`,
        );
      } else {
        Alert.alert(createdAlert.title, `${createdAlert.messageForPatient}${tutorLine}`);
      }
      return;
    }

    Alert.alert('Guardado', 'Medición registrada en el dispositivo.');
  };

  const exportSummary = async () => {
    const head =
      'Resumen local de telemonitoreo (no constituye historia clínica).\n' +
      `Generado: ${new Date().toLocaleString()}\n` +
      `Total mediciones exportadas: ${readings.length}\n\n`;
    const chronological = sortChronological(readings);
    const lines = chronological.map((r) => {
      const hr = r.heartRate ? ` | FC ${r.heartRate}` : '';
      const sx = r.symptoms ? ` | Síntomas: ${r.symptoms}` : '';
      const nt = r.note ? ` | Nota: ${r.note}` : '';
      return `${new Date(r.createdAt).toLocaleString()} | ${r.systolic}/${r.diastolic} mmHg${hr} | ${r.riskLabel}${sx}${nt}`;
    });
    const body = lines.length ? lines.join('\n') : 'Sin mediciones.';
    const text = `${head}${body}`;
    await Clipboard.setStringAsync(text);
    Alert.alert('Copiado', 'El resumen se copió al portapapeles.');
  };

  const adjustGoal = async (delta: number) => {
    const nextGoal = Math.min(21, Math.max(1, settings.weeklyGoal + delta));
    const next = { ...settings, weeklyGoal: nextGoal };
    setSettings(next);
    await saveSettings(next);
  };

  return (
    <ElegantScreenShell edges={['top']}>
      <ResponsiveContainer>
      <FlatList
        style={styles.listFlex}
        contentContainerStyle={styles.list}
        data={readings}
        extraData={readingsDataSignature}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <View style={styles.headerBlock}>
            <View style={styles.topMark}>
              <View style={styles.crownDot}>
                <Ionicons name="pulse" size={18} color={elegant.gold} />
              </View>
            </View>
            <Text style={styles.heroTitleMain}>MONITOREO</Text>
            <Text style={styles.heroTitleSub}>TELEMEDICIÓN</Text>
            {session ? (
              <Text style={styles.sessionLine}>
                Paciente: <Text style={styles.sessionStrong}>{session.displayName}</Text> ·{' '}
                {session.email}
              </Text>
            ) : null}
            <Text style={styles.heroSubtitle}>
              Sus mediciones se guardan solo en este dispositivo. Puede consultarlas cuando quiera; no
              sustituyen la opinión de su médico o enfermera.
            </Text>

            {hero ? (
              <View style={styles.heroCard}>
                <View style={styles.heroHeartRow}>
                  <Ionicons name="heart" size={26} color={elegant.gold} />
                  <Text style={styles.heroCardLabel}>Última medición</Text>
                </View>
                <View style={styles.heroNums}>
                  <View
                    style={styles.heroMetric}
                    accessible
                    accessibilityLabel={`Sistólica ${hero.systolic} milímetros de mercurio`}
                  >
                    <Text style={styles.heroMetricTag}>Sistólica</Text>
                    <Text style={styles.heroSys}>{hero.systolic}</Text>
                    <Text style={styles.heroUnit}>mmHg</Text>
                  </View>
                  <View
                    style={styles.heroMetric}
                    accessible
                    accessibilityLabel={`Diastólica ${hero.diastolic} milímetros de mercurio`}
                  >
                    <Text style={styles.heroMetricTag}>Diastólica</Text>
                    <Text style={styles.heroDia}>{hero.diastolic}</Text>
                    <Text style={styles.heroUnit}>mmHg</Text>
                  </View>
                </View>
                <View style={styles.heroPulseRow}>
                  <Text style={styles.heroPulseLabel}>Pulso</Text>
                  <Text style={styles.heroPulseVal}>
                    {hero.heartRate != null && hero.heartRate > 0 ? hero.heartRate : '—'}
                  </Text>
                  {hero.heartRate != null && hero.heartRate > 0 ? (
                    <Text style={styles.heroPulseUnit}>lpm</Text>
                  ) : null}
                  <Text style={styles.heroPp}>
                    PP {pulsePressure(hero.systolic, hero.diastolic)} mmHg
                  </Text>
                </View>
                <RiskBadge level={hero.riskLevel} label={hero.riskLabel} />
              </View>
            ) : null}

            {careAlerts.length > 0 ? (
              <Card tone="elegant">
                <Text style={styles.sectionLabel}>Avisos con su tutor</Text>
                <Text style={styles.sectionHint}>
                  Cuando la presión sale alta, usted y su tutor reciben un mensaje cercano. Marque «Lo leí»
                  cuando ya lo haya leído.
                </Text>
                {careAlerts.slice(0, 8).map((a) => (
                  <View
                    key={a.id}
                    style={[styles.alertBlock, { borderLeftColor: alertAccent(a.severity) }]}
                  >
                    <Text style={styles.alertTitle}>{a.title}</Text>
                    <Text style={styles.alertMeta}>
                      {new Date(a.createdAt).toLocaleString()} · {a.systolic}/{a.diastolic} mmHg ·{' '}
                      {classifyBloodPressure(a.systolic, a.diastolic).label}
                    </Text>
                    <Text style={styles.alertBody}>{a.messageForPatient}</Text>
                    {a.seenByPatient ? (
                      <Text style={styles.alertSeen}>Leído</Text>
                    ) : (
                      <PrimaryButton
                        variant="elegantSoft"
                        accessibilityLabel="Marcar aviso como leído"
                        onPress={async () => {
                          await markAlertSeenByPatient(a.id);
                          setCareAlerts((prev) =>
                            prev.map((x) => (x.id === a.id ? { ...x, seenByPatient: true } : x)),
                          );
                        }}
                      >
                        Lo leí
                      </PrimaryButton>
                    )}
                  </View>
                ))}
              </Card>
            ) : null}

            <Text style={styles.sectionLabel}>Ver gráficas por periodo</Text>
            <Text style={styles.sectionHint}>Toque la opción que prefiera. «Todo» muestra todas las mediciones guardadas.</Text>
            <View style={styles.chipRow}>
              {([7, 30, 90] as const).map((d) => (
                <Pressable
                  key={d}
                  hitSlop={comfort.hitSlop}
                  accessibilityRole="button"
                  accessibilityLabel={d === 7 ? 'Últimos 7 días' : d === 30 ? 'Últimos 30 días' : 'Últimos 90 días'}
                  onPress={() => setRangePreset(d)}
                  style={[styles.chip, rangePreset === d && styles.chipOn]}
                >
                  <Text style={[styles.chipText, rangePreset === d && styles.chipTextOn]}>
                    {d === 7 ? '7 días' : d === 30 ? '30 días' : '90 días'}
                  </Text>
                </Pressable>
              ))}
              <Pressable
                hitSlop={comfort.hitSlop}
                accessibilityRole="button"
                accessibilityLabel="Todas las mediciones guardadas"
                onPress={() => setRangePreset('all')}
                style={[styles.chip, rangePreset === 'all' && styles.chipOn]}
              >
                <Text style={[styles.chipText, rangePreset === 'all' && styles.chipTextOn]}>
                  Todo
                </Text>
              </Pressable>
            </View>

            <MonitorAnalyticsSection chartWidth={chartWidth} filtered={filteredForCharts} />

            <PrimaryButton
              variant="elegantOutline"
              accessibilityLabel="Copiar informe de mediciones"
              accessibilityHint="Guarda un resumen en el portapapeles para pegarlo en un mensaje o documento."
              onPress={() => void exportSummary()}
            >
              Copiar informe (texto para PDF)
            </PrimaryButton>

            <Card tone="elegant">
              <Text style={styles.sectionLabel}>Registrar nueva medición</Text>
              <Text style={styles.sectionHint}>
                Escriba los números que marca el tensiómetro. La frecuencia cardiaca y las notas son
                opcionales.
              </Text>
              <View style={styles.row2}>
                <View style={styles.flex}>
                  <Field
                    tone="elegant"
                    label="Sistólica en el tensiómetro (mmHg)"
                    value={sysText}
                    onChangeText={setSysText}
                    keyboardType="numeric"
                    placeholder="Ej. 128"
                  />
                </View>
                <View style={styles.flex}>
                  <Field
                    tone="elegant"
                    label="Diastólica en el tensiómetro (mmHg)"
                    value={diaText}
                    onChangeText={setDiaText}
                    keyboardType="numeric"
                    placeholder="Ej. 82"
                  />
                </View>
              </View>
              <Field
                tone="elegant"
                label="Pulso o latidos (opcional)"
                value={hrText}
                onChangeText={setHrText}
                keyboardType="numeric"
                placeholder="Ej. 72"
              />
              <Field
                tone="elegant"
                label="Síntomas (opcional)"
                value={symptoms}
                onChangeText={setSymptoms}
                placeholder="Ej. cefalea, mareo…"
              />
              <Field
                tone="elegant"
                label="Nota (opcional)"
                value={note}
                onChangeText={setNote}
                multiline
                placeholder="Contexto: medicación, estrés, etc."
              />

              <View style={styles.previewRow}>
                <RiskBadge level={live.level} label={live.label} />
                <Text style={styles.previewDetail}>{live.detail}</Text>
              </View>

              <PrimaryButton
                variant="elegantOutline"
                accessibilityLabel="Guardar esta medición"
                onPress={() => void saveMeasurement()}
              >
                Guardar medición
              </PrimaryButton>
            </Card>

            <Card tone="elegant">
              <Text style={styles.sectionLabel}>Meta semanal</Text>
              <Text style={styles.sectionHint}>
                Cuántas veces por semana quiere tomarse la presión. Use los botones para subir o bajar la
                meta.
              </Text>
              <Text style={styles.muted}>
                Meta: {settings.weeklyGoal} mediciones en 7 días · Lleva {weekCount} esta semana
              </Text>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${Math.round(goalProgress * 100)}%` }]} />
              </View>
              <View style={styles.row2}>
                <PrimaryButton
                  variant="elegantSoft"
                  style={styles.flex}
                  accessibilityLabel="Bajar meta semanal"
                  onPress={() => void adjustGoal(-1)}
                >
                  Menos
                </PrimaryButton>
                <PrimaryButton
                  variant="elegantSoft"
                  style={styles.flex}
                  accessibilityLabel="Subir meta semanal"
                  onPress={() => void adjustGoal(1)}
                >
                  Más
                </PrimaryButton>
              </View>
            </Card>

            <Text style={styles.sectionLabel}>Historial</Text>
            <Text style={styles.sectionHint}>Lista de las mediciones guardadas, de la más reciente a la más antigua.</Text>
          </View>
        }
        ListEmptyComponent={
          <Text style={styles.emptyList}>Cuando guarde una medición, aparecerá aquí la lista.</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.historyRow}>
            <View style={styles.historyTop}>
              <Text style={styles.historyDate}>{new Date(item.createdAt).toLocaleString()}</Text>
              <RiskBadge level={item.riskLevel} label={item.riskLabel} />
            </View>
            <Text style={styles.historyMain}>
              {item.systolic}/{item.diastolic} mmHg
              {item.heartRate ? ` · FC ${item.heartRate}` : ''}
            </Text>
            {item.symptoms ? <Text style={styles.muted}>Síntomas: {item.symptoms}</Text> : null}
            {item.note ? <Text style={styles.muted}>Nota: {item.note}</Text> : null}
          </View>
        )}
      />
      </ResponsiveContainer>
    </ElegantScreenShell>
  );
}

const styles = StyleSheet.create({
  listFlex: { flex: 1 },
  list: { paddingTop: theme.space.md, paddingBottom: 40, gap: comfort.stackGap },
  headerBlock: { gap: comfort.stackGap },
  topMark: { alignSelf: 'stretch', marginBottom: 6 },
  crownDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: elegant.line,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  heroTitleMain: {
    color: elegant.text,
    fontWeight: '300',
    fontSize: 28,
    letterSpacing: 5,
    textAlign: 'center',
  },
  heroTitleSub: {
    color: elegant.textSoft,
    fontWeight: '500',
    fontSize: 15,
    letterSpacing: 2,
    textAlign: 'center',
    marginBottom: 10,
  },
  sessionLine: { fontSize: 16, lineHeight: 22, color: elegant.muted },
  sessionStrong: { fontWeight: '800', color: elegant.text },
  heroSubtitle: {
    fontSize: 17,
    lineHeight: 26,
    color: elegant.textSoft,
    textAlign: 'center',
  },
  heroCard: {
    backgroundColor: elegant.surface,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: elegant.cardBorder,
    padding: comfort.cardPadding + 4,
    shadowOpacity: 0,
    elevation: 0,
  },
  heroHeartRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  heroCardLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: elegant.textSoft,
    letterSpacing: 0.3,
  },
  heroNums: { flexDirection: 'row', gap: 16, marginBottom: 14 },
  heroMetric: { flex: 1 },
  heroMetricTag: { fontSize: 14, fontWeight: '700', color: elegant.muted, marginBottom: 4 },
  heroSys: { fontSize: 42, fontWeight: '400', color: elegant.text, letterSpacing: -0.5 },
  heroDia: { fontSize: 42, fontWeight: '400', color: ch.diastolic, letterSpacing: -0.5 },
  heroUnit: { fontSize: 15, color: elegant.muted, marginTop: 4 },
  heroPulseRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  heroPulseLabel: { fontSize: 14, fontWeight: '800', color: elegant.textSoft },
  heroPulseVal: { fontSize: 28, fontWeight: '500', color: ch.pulse },
  heroPulseUnit: { fontSize: 15, color: elegant.muted },
  heroPp: { fontSize: 15, fontWeight: '600', color: elegant.gold, marginLeft: 'auto' },
  chipRow: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  chip: {
    minHeight: comfort.minTouch,
    paddingVertical: 14,
    paddingHorizontal: 18,
    justifyContent: 'center',
    borderRadius: 999,
    backgroundColor: elegant.surface,
    borderWidth: 1,
    borderColor: elegant.line,
  },
  chipOn: {
    backgroundColor: 'rgba(232,197,71,0.1)',
    borderColor: elegant.gold,
  },
  chipText: { fontSize: 16, fontWeight: '700', color: elegant.muted },
  chipTextOn: { color: elegant.gold, fontWeight: '800' },
  sectionLabel: {
    fontSize: 17,
    fontWeight: '800',
    color: elegant.text,
    marginBottom: 6,
    letterSpacing: 0.2,
  },
  sectionHint: {
    fontSize: 16,
    lineHeight: 24,
    color: elegant.textSoft,
    marginBottom: 10,
    marginTop: -2,
  },
  row2: { flexDirection: 'row', gap: 14 },
  flex: { flex: 1 },
  previewRow: { gap: 10, marginTop: 4 },
  previewDetail: { fontSize: 16, lineHeight: 24, color: elegant.textSoft },
  muted: { fontSize: 16, lineHeight: 24, color: elegant.muted },
  progressTrack: {
    height: 14,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
  },
  progressFill: {
    height: 14,
    backgroundColor: elegant.gold,
  },
  historyRow: {
    backgroundColor: elegant.surface,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: elegant.cardBorder,
    padding: comfort.cardPadding,
    marginBottom: 10,
    shadowOpacity: 0,
    elevation: 0,
  },
  historyTop: { flexDirection: 'row', justifyContent: 'space-between', gap: 10, marginBottom: 6 },
  historyDate: { fontSize: 15, lineHeight: 20, color: elegant.muted, flex: 1 },
  historyMain: { fontSize: 19, fontWeight: '700', color: elegant.text, lineHeight: 28 },
  emptyList: { fontSize: 17, lineHeight: 26, color: elegant.muted, textAlign: 'center', paddingVertical: 20 },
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
});
