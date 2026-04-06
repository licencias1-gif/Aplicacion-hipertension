import type { PropsWithChildren } from 'react';
import { Pressable, StyleSheet, Text, ViewStyle } from 'react-native';

import { comfort } from '../../theme/comfort';
import { elegant } from '../../theme/elegant';
import { theme } from '../../theme';

type Props = PropsWithChildren<{
  onPress: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'ghost' | 'elegantOutline' | 'elegantSoft';
  style?: ViewStyle;
  accessibilityLabel?: string;
  accessibilityHint?: string;
}>;

export function PrimaryButton({
  onPress,
  disabled,
  variant = 'primary',
  style,
  children,
  accessibilityLabel,
  accessibilityHint,
}: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      disabled={disabled}
      hitSlop={comfort.hitSlop}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        variant === 'primary' && styles.primary,
        variant === 'secondary' && styles.secondary,
        variant === 'ghost' && styles.ghost,
        variant === 'elegantOutline' && styles.elegantOutline,
        variant === 'elegantSoft' && styles.elegantSoft,
        variant === 'elegantOutline' && pressed && styles.elegantOutlinePressed,
        variant === 'elegantSoft' && pressed && styles.elegantSoftPressed,
        variant !== 'elegantOutline' && variant !== 'elegantSoft' && pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      <Text
        style={[
          styles.label,
          variant === 'primary' && styles.labelOnPrimary,
          variant === 'secondary' && styles.labelOnSecondary,
          variant === 'ghost' && styles.labelGhost,
          variant === 'elegantOutline' && styles.labelElegant,
          variant === 'elegantSoft' && styles.labelElegant,
        ]}
      >
        {children}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: theme.radius.md,
    paddingVertical: 14,
    paddingHorizontal: 18,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: {
    backgroundColor: theme.color.accent,
  },
  secondary: {
    backgroundColor: theme.color.accentMuted,
    borderWidth: 1,
    borderColor: theme.color.border,
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  elegantOutline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: elegant.lineFocus,
    paddingVertical: 17,
    minHeight: 56,
  },
  elegantOutlinePressed: {
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  elegantSoft: {
    backgroundColor: elegant.surfaceHover,
    borderWidth: 1,
    borderColor: elegant.line,
    paddingVertical: 15,
    minHeight: 54,
  },
  elegantSoftPressed: {
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  labelElegant: {
    color: elegant.text,
    fontWeight: '600',
    letterSpacing: 0.5,
    fontSize: 17,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.9,
  },
  disabled: {
    opacity: 0.55,
  },
  label: {
    fontSize: 17,
    fontWeight: '700',
  },
  labelOnPrimary: { color: '#ffffff' },
  labelOnSecondary: { color: theme.color.accent },
  labelGhost: { color: theme.color.accent },
});
