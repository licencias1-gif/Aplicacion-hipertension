import { Pressable, StyleSheet, Text, View } from 'react-native';

import { comfort } from '../../theme/comfort';
import { elegant } from '../../theme/elegant';
import { theme } from '../../theme';

type Props = {
  title: string;
  subtitle?: string;
  value: number;
  onChange: (v: number) => void;
  tone?: 'light' | 'elegant';
};

export function LikertRow({ title, subtitle, value, onChange, tone = 'light' }: Props) {
  const el = tone === 'elegant';
  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Text style={[styles.title, el && styles.titleElegant]}>{title}</Text>
        {subtitle ? <Text style={[styles.subtitle, el && styles.subtitleElegant]}>{subtitle}</Text> : null}
      </View>
      <View style={styles.row}>
        {[1, 2, 3, 4, 5].map((n) => {
          const active = value === n;
          return (
            <Pressable
              key={n}
              accessibilityRole="button"
              accessibilityLabel={`${title}: ${n} de cinco`}
              hitSlop={comfort.hitSlop}
              onPress={() => onChange(n)}
              style={[
                styles.chip,
                el && styles.chipElegant,
                active && (el ? styles.chipActiveElegant : styles.chipActive),
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  el && styles.chipTextElegant,
                  active && (el ? styles.chipTextActiveElegant : styles.chipTextActive),
                ]}
              >
                {n}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 14 },
  header: { gap: 8 },
  title: { ...theme.type.body, fontWeight: '700', color: theme.color.text, fontSize: 17 },
  titleElegant: { color: elegant.text, fontSize: 18, lineHeight: 26 },
  subtitle: { ...theme.type.small, color: theme.color.textMuted, fontSize: 15, lineHeight: 22 },
  subtitleElegant: { color: elegant.textSoft, fontSize: 16, lineHeight: 24 },
  row: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  chip: {
    minWidth: comfort.chip,
    minHeight: comfort.chip,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: theme.color.border,
    backgroundColor: theme.color.surface,
    alignItems: 'center',
  },
  chipElegant: {
    borderColor: elegant.line,
    backgroundColor: elegant.surface,
  },
  chipActive: {
    borderColor: theme.color.accent,
    backgroundColor: theme.color.accentMuted,
  },
  chipActiveElegant: {
    borderColor: elegant.gold,
    backgroundColor: 'rgba(232,197,71,0.12)',
  },
  chipText: { fontWeight: '800', color: theme.color.textMuted, fontSize: 18 },
  chipTextElegant: { color: elegant.muted, fontSize: 19 },
  chipTextActive: { color: theme.color.accent },
  chipTextActiveElegant: { color: elegant.gold },
});
