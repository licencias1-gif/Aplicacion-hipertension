import type { PropsWithChildren } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';

import { useResponsive } from '../../lib/responsive';

type Props = PropsWithChildren<{
  style?: ViewStyle;
  /** Sin flex:1 cuando el hijo debe medir su alto (p. ej. ScrollView con shrink). */
  noFlex?: boolean;
}>;

/**
 * Columna de contenido centrada y acotada: mismo comportamiento en móvil, tablet y web.
 */
export function ResponsiveContainer({ children, style, noFlex }: Props) {
  const r = useResponsive();
  return (
    <View
      style={[
        styles.base,
        !noFlex && styles.flex,
        {
          maxWidth: r.maxContentWidth,
          paddingHorizontal: r.insetX,
          alignSelf: 'center',
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    width: '100%',
  },
  flex: {
    flex: 1,
  },
});
