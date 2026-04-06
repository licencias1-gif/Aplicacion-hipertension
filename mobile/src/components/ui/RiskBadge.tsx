import { StyleSheet, Text, View } from 'react-native';

import { riskColor } from '../../lib/bloodPressure';
import type { RiskLevel } from '../../types/models';
import { theme } from '../../theme';

type Props = { level: RiskLevel; label: string };

export function RiskBadge({ level, label }: Props) {
  const color = riskColor(level);
  return (
    <View style={[styles.badge, { borderColor: color, backgroundColor: `${color}12` }]}>
      <Text style={[styles.text, { color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  text: {
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.2,
    color: theme.color.text,
  },
});
