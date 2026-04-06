import { LineChart } from 'react-native-gifted-charts';
import { StyleSheet, Text, View } from 'react-native';

import type { ChartPoint } from '../../lib/monitorAnalytics';
import { elegant } from '../../theme/elegant';

const c = elegant.chart;

type Props = {
  chartWidth: number;
  /** Cambia cuando cambian las lecturas; fuerza remonte del SVG y evita gráficas “congeladas”. */
  seriesKey: string;
  sys: ChartPoint[];
  dia: ChartPoint[];
  pulse: ChartPoint[];
  pp: ChartPoint[];
};

const CHART_H = 200;
const Y_AXIS_W = 44;

function baseLineProps(parentWidth: number) {
  return {
    parentWidth,
    height: CHART_H,
    yAxisLabelWidth: Y_AXIS_W,
    xAxisColor: c.axis,
    yAxisColor: c.axis,
    rulesColor: c.grid,
    hideRules: false,
    xAxisThickness: 1,
    yAxisThickness: 1,
    yAxisTextStyle: { color: elegant.muted, fontSize: 12 },
    xAxisLabelTextStyle: { color: elegant.muted, fontSize: 12 },
    noOfSections: 4,
    isAnimated: true,
    curved: true,
    thickness: 2,
  } as const;
}

export function BloodPressureCharts({ chartWidth, seriesKey, sys, dia, pulse, pp }: Props) {
  const base = baseLineProps(chartWidth);

  return (
    <View style={styles.wrap}>
      <Text style={styles.chartTitle}>Sistólica / diastólica (mmHg)</Text>
      <LineChart
        key={`${seriesKey}-sysdia`}
        {...base}
        data={sys}
        data2={dia}
        animateOnDataChange
        color1={c.systolic}
        color2={c.diastolic}
        thickness1={2}
        thickness2={2}
        hideDataPoints1
        hideDataPoints2
        areaChart1
        areaChart2
        intersectionAreaConfig={{ fillColor: 'rgba(198, 40, 40, 0.1)' }}
        startFillColor1="rgba(198,40,40,0.12)"
        endFillColor1="rgba(198,40,40,0.02)"
        startFillColor2="rgba(46,125,50,0.12)"
        endFillColor2="rgba(46,125,50,0.02)"
      />

      {pulse.length > 0 ? (
        <>
          <Text style={[styles.chartTitle, styles.chartTitleSpaced]}>Frecuencia cardiaca</Text>
          <LineChart
            key={`${seriesKey}-pulse`}
            {...base}
            data={pulse}
            color1={c.pulse}
            hideDataPoints1
            areaChart
            animateOnDataChange
            startFillColor1="rgba(21,101,192,0.22)"
            endFillColor1="rgba(21,101,192,0.03)"
          />
        </>
      ) : (
        <Text style={styles.hint}>
          Añade la FC en nuevas mediciones para ver la tendencia de pulso.
        </Text>
      )}

      <Text style={[styles.chartTitle, styles.chartTitleSpaced]}>Presión de pulso (mmHg)</Text>
      <LineChart
        key={`${seriesKey}-pp`}
        {...base}
        data={pp}
        color1={c.pulsePressure}
        hideDataPoints1
        areaChart
        animateOnDataChange
        startFillColor1="rgba(184,134,11,0.2)"
        endFillColor1="rgba(184,134,11,0.03)"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 0 },
  chartTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: elegant.textSoft,
    marginBottom: 8,
    letterSpacing: 0.3,
  },
  chartTitleSpaced: { marginTop: 14 },
  hint: {
    marginTop: 12,
    fontSize: 16,
    lineHeight: 24,
    color: elegant.muted,
  },
});
