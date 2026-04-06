import { StyleSheet, Text, TextInput, View } from 'react-native';

import { elegant } from '../../theme/elegant';
import { theme } from '../../theme';

type Props = {
  label: string;
  value: string;
  onChangeText: (t: string) => void;
  placeholder?: string;
  keyboardType?: 'default' | 'numeric';
  multiline?: boolean;
  tone?: 'light' | 'elegant';
};

export function Field({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = 'default',
  multiline,
  tone = 'light',
}: Props) {
  const isElegant = tone === 'elegant';
  return (
    <View style={styles.wrap}>
      <Text style={[styles.label, isElegant && styles.labelElegant]}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        keyboardType={keyboardType}
        multiline={multiline}
        style={[styles.input, multiline && styles.inputMulti, isElegant && styles.inputElegant]}
        placeholderTextColor={isElegant ? elegant.textSoft : theme.color.textMuted}
        underlineColorAndroid="transparent"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 10 },
  label: { ...theme.type.label, color: theme.color.textMuted, textTransform: 'uppercase' },
  labelElegant: {
    color: elegant.textSoft,
    fontSize: 15,
    fontWeight: '700',
    textTransform: 'none',
    letterSpacing: 0.2,
  },
  input: {
    borderWidth: 1,
    borderColor: theme.color.border,
    backgroundColor: theme.color.surface,
    borderRadius: theme.radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: theme.color.text,
    fontSize: 17,
    minHeight: 48,
  },
  inputElegant: {
    borderColor: elegant.line,
    backgroundColor: elegant.inputBg,
    color: elegant.text,
    fontSize: 18,
    minHeight: 56,
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  inputMulti: { minHeight: 104, textAlignVertical: 'top' },
});
