import { StyleSheet, Text, View } from 'react-native';

import { BloodPressureCharts } from './BloodPressureCharts';
import {
  buildDualPressureSeries,
  buildPulseSeries,
  distributionByBuckets,
  ensureTwoPoints,
  metricStats,
  readingsSeriesFingerprint,
  REF_BUCKET_LABELS,
  type RefBucket,
} from '../../lib/monitorAnalytics';
import { comfort } from '../../theme/comfort';
import { elegant } from '../../theme/elegant';
import { theme } from '../../theme';
import type { BloodPressureReading } from '../../types/models';

const ch = elegant.chart;

const BUCKET_ORDER: RefBucket[] = [
  'low',
  'optimal',
  'normal',
  'highNormal',
  'hypertension',
];

function fmt(n: number): string {
  return n.toLocaleString(undefined, { maximumFractionDigits: 1 });
}

function StatsRow({
  label,
  color,
  stats,
}: {
  label: string;
  color: string;
  stats: { min: number; max: number; mean: number; median: number };
}) {
  return (
    <View style={styles.statsRow}>
      <Text style={[styles.statsLabel, { color }]} numberOfLines={1}>
        {label}
      </Text>
      <Text style={styles.statsCell}>{fmt(stats.max)}</Text>
      <Text style={styles.statsCell}>{fmt(stats.min)}</Text>
      <Text style={styles.statsCell}>{fmt(stats.mean)}</Text>
      <Text style={styles.statsCell}>{fmt(stats.median)}</Text>
    </View>
  );
}

type Props = {
  chartWidth: number;
  filtered: BloodPressureReading[];
};

export function MonitorAnalyticsSection({ chartWidth, filtered }: Props) {
  if (filtered.length === 0) {
    return (
      <View style={styles.card}>
        <Text style={styles.emptyTitle}>Sin datos en este periodo</Text>
        <Text style={styles.emptyBody}>
          Cambia el rango (7, 30 o 90 días) o registra nuevas mediciones.
        </Text>
      </View>
    );
  }

  const { sys, dia, pp } = buildDualPressureSeries(filtered);
  const sysPts = ensureTwoPoints(sys);
  const diaPts = ensureTwoPoints(dia);
  const pulsePts = ensureTwoPoints(buildPulseSeries(filtered));
  const ppPts = ensureTwoPoints(pp);

  const sysStats = metricStats(filtered.map((r) => r.systolic));
  const diaStats = metricStats(filtered.map((r) => r.diastolic));
  const hrVals = filtered.map((r) => r.heartRate).filter((n): n is number => n != null && n > 0);
  const hrStats = hrVals.length ? metricStats(hrVals) : null;
  const ppStats = metricStats(filtered.map((r) => r.systolic - r.diastolic));

  const { sys: sysDist, dia: diaDist } = distributionByBuckets(filtered);
  const n = filtered.length;
  const seriesKey = readingsSeriesFingerprint(filtered);

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Datos registrados</Text>
      <Text style={styles.cardSub}>
        {filtered.length} medición{filtered.length === 1 ? '' : 'es'} en el periodo seleccionado. Las
        gráficas reflejan solo mediciones guardadas en este dispositivo.
      </Text>

      <BloodPressureCharts
        chartWidth={chartWidth}
        seriesKey={seriesKey}
        sys={sysPts}
        dia={diaPts}
        pulse={pulsePts}
        pp={ppPts}
      />

      <Text style={[styles.cardTitle, styles.blockTitle]}>Resumen numérico</Text>
      <View style={styles.statsHead}>
        <Text style={[styles.statsHeadCell, styles.statsHeadLabel]} />
        <Text style={styles.statsHeadCell}>Máx.</Text>
        <Text style={styles.statsHeadCell}>Mín.</Text>
        <Text style={styles.statsHeadCell}>Media</Text>
        <Text style={styles.statsHeadCell}>Med.</Text>
      </View>
      {sysStats ? <StatsRow label="Sistólica" color={ch.systolic} stats={sysStats} /> : null}
      {diaStats ? <StatsRow label="Diastólica" color={ch.diastolic} stats={diaStats} /> : null}
      {hrStats ? <StatsRow label="Pulso" color={ch.pulse} stats={hrStats} /> : null}
      {ppStats ? <StatsRow label="Presión pulso" color={ch.pulsePressure} stats={ppStats} /> : null}

      <Text style={[styles.cardTitle, styles.blockTitle]}>Lecturas vs referencia</Text>
      <Text style={styles.cardSub}>
        Porcentaje según umbrales orientativos (no diagnóstico). N = {n} mediciones.
      </Text>
      <View style={styles.distHead}>
        <Text style={styles.distCat}>Categoría</Text>
        <Text style={styles.distCol}>Sistólica</Text>
        <Text style={styles.distCol}>Diastólica</Text>
      </View>
      {BUCKET_ORDER.map((key) => {
        const s = sysDist[key];
        const d = diaDist[key];
        return (
          <View key={key} style={styles.distRow}>
            <Text style={styles.distCat}>{REF_BUCKET_LABELS[key]}</Text>
            <Text style={styles.distCol}>
              {n ? `${Math.round((s / n) * 100)}% (${s})` : '—'}
            </Text>
            <Text style={styles.distCol}>
              {n ? `${Math.round((d / n) * 100)}% (${d})` : '—'}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: elegant.surface,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: elegant.cardBorder,
    padding: comfort.cardPadding + 2,
    shadowOpacity: 0,
    elevation: 0,
    gap: 6,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: elegant.text,
    letterSpacing: 0.2,
  },
  cardSub: {
    marginTop: 6,
    fontSize: 16,
    lineHeight: 24,
    color: elegant.textSoft,
    marginBottom: 10,
  },
  blockTitle: { marginTop: 18 },
  emptyTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: elegant.text,
  },
  emptyBody: {
    marginTop: 8,
    fontSize: 17,
    lineHeight: 26,
    color: elegant.muted,
  },
  statsHead: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: elegant.line,
    paddingBottom: 6,
    marginTop: 8,
  },
  statsHeadLabel: { flex: 1.2 },
  statsHeadCell: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
    color: elegant.muted,
    textAlign: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: elegant.line,
  },
  statsLabel: { flex: 1.2, fontSize: 15, fontWeight: '700' },
  statsCell: {
    flex: 1,
    fontSize: 15,
    color: elegant.text,
    textAlign: 'center',
  },
  distHead: {
    flexDirection: 'row',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: elegant.line,
    marginTop: 4,
  },
  distRow: {
    flexDirection: 'row',
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: elegant.line,
  },
  distCat: { flex: 1.4, fontSize: 15, fontWeight: '600', color: elegant.text },
  distCol: { flex: 1, fontSize: 15, color: elegant.muted, textAlign: 'right' },
});
