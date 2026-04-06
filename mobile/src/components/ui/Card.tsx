import type { PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';

import { comfort } from '../../theme/comfort';
import { elegant } from '../../theme/elegant';
import { theme } from '../../theme';

type Props = PropsWithChildren<{
  /** `elegant`: mismo lenguaje visual que el inicio de sesión (vidrio oscuro). */
  tone?: 'light' | 'elegant';
}>;

export function Card({ children, tone = 'light' }: Props) {
  return <View style={[styles.base, tone === 'elegant' ? styles.elegant : styles.light]}>{children}</View>;
}

const styles = StyleSheet.create({
  base: {
    borderRadius: theme.radius.md,
    borderWidth: 1,
  },
  light: {
    backgroundColor: theme.color.surface,
    borderColor: theme.color.border,
    padding: theme.space.md,
    ...theme.shadow.card,
  },
  elegant: {
    backgroundColor: elegant.surface,
    borderColor: elegant.cardBorder,
    padding: comfort.cardPadding,
    paddingVertical: comfort.cardPadding + 2,
    gap: 4,
    shadowOpacity: 0,
    elevation: 0,
  },
});
