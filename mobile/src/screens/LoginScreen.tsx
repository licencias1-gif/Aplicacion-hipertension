import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DEMO_LOGIN_BY_ROLE } from '../auth/demoAccounts';
import type { UserRole } from '../auth/types';
import { ResponsiveContainer } from '../components/ui/ResponsiveContainer';
import { useAuth } from '../context/AuthContext';
import { useResponsive } from '../lib/responsive';
import { comfort } from '../theme/comfort';

const ROLES: { id: UserRole; label: string }[] = [
  { id: 'doctor', label: 'Médico' },
  { id: 'patient', label: 'Paciente' },
  { id: 'tutor', label: 'Tutor' },
];

const ink = {
  text: '#f8fafc',
  textSoft: 'rgba(248,250,252,0.78)',
  muted: '#b8c5d6',
  line: 'rgba(255,255,255,0.28)',
  lineFocus: 'rgba(255,255,255,0.55)',
  danger: '#fca5a5',
  gold: '#e8c547',
};

export function LoginScreen() {
  const { signIn } = useAuth();
  const r = useResponsive();
  const [role, setRole] = useState<UserRole>('patient');
  const [email, setEmail] = useState(DEMO_LOGIN_BY_ROLE.patient.email);
  const [password, setPassword] = useState(DEMO_LOGIN_BY_ROLE.patient.password);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [roleModal, setRoleModal] = useState(false);
  const [focusSlot, setFocusSlot] = useState<'email' | 'password' | null>(null);

  const roleLabel = useMemo(() => ROLES.find((x) => x.id === role)?.label ?? 'Paciente', [role]);

  const avatarLetter = useMemo(() => {
    if (email.trim().length > 0) {
      return email.trim().charAt(0).toUpperCase();
    }
    return roleLabel.charAt(0).toUpperCase();
  }, [email, roleLabel]);

  const submit = async () => {
    setError(null);
    if (!email.trim() || !password) {
      setError('Completa correo y contraseña.');
      return;
    }
    setBusy(true);
    try {
      const res = await signIn(email, password, role);
      if (!res.ok) {
        setError(res.message);
      }
    } finally {
      setBusy(false);
    }
  };

  const titleSize = Math.round(34 * r.typeScale);
  const subtitleSize = Math.round(15 * r.typeScale);

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={['#353535', '#1c1c1c', '#0a0a0a']}
        locations={[0, 0.42, 1]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <ResponsiveContainer style={styles.flex}>
          <KeyboardAvoidingView
            style={styles.flex}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          >
            <ScrollView
              contentContainerStyle={styles.scroll}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.topMark}>
                <View style={styles.crownDot}>
                  <Ionicons name="pulse" size={18} color={ink.gold} />
                </View>
              </View>

              <Text style={[styles.titleMain, { fontSize: titleSize }]}>ACCESO</Text>
              <Text style={[styles.titleSub, { fontSize: subtitleSize }]}>TELEMONITOREO</Text>

              <View style={styles.avatarRing}>
                <Text style={styles.avatarChar}>{avatarLetter}</Text>
              </View>

              <View style={styles.form}>
                <Pressable
                  onPress={() => {
                    setRoleModal(true);
                    setError(null);
                  }}
                  style={styles.slotRow}
                  hitSlop={comfort.hitSlop}
                  accessibilityRole="button"
                  accessibilityLabel="Tipo de usuario"
                  accessibilityHint="Abre la lista para elegir paciente, médico o tutor. Se rellenarán correo y contraseña de demostración."
                >
                  <Ionicons name="person-outline" size={24} color={ink.textSoft} style={styles.slotIcon} />
                  <Text style={styles.slotValue} numberOfLines={1}>
                    {roleLabel}
                  </Text>
                  <Ionicons name="chevron-down" size={22} color={ink.textSoft} />
                </Pressable>
                <View style={styles.underline} />

                <View style={styles.slotRow}>
                  <Ionicons name="mail-outline" size={24} color={ink.textSoft} style={styles.slotIcon} />
                  <TextInput
                    value={email}
                    onChangeText={setEmail}
                    onFocus={() => setFocusSlot('email')}
                    onBlur={() => setFocusSlot(null)}
                    autoCapitalize="none"
                    autoCorrect={false}
                    keyboardType="email-address"
                    placeholder="tu@correo.com"
                    placeholderTextColor={ink.textSoft}
                    style={styles.slotInput}
                    underlineColorAndroid="transparent"
                    accessibilityLabel="Correo electrónico"
                  />
                </View>
                <View style={[styles.underline, focusSlot === 'email' && styles.underlineActive]} />

                <View style={styles.slotRow}>
                  <Ionicons name="lock-closed-outline" size={24} color={ink.textSoft} style={styles.slotIcon} />
                  <TextInput
                    value={password}
                    onChangeText={setPassword}
                    onFocus={() => setFocusSlot('password')}
                    onBlur={() => setFocusSlot(null)}
                    secureTextEntry
                    placeholder="Contraseña"
                    placeholderTextColor={ink.textSoft}
                    style={styles.slotInput}
                    underlineColorAndroid="transparent"
                    accessibilityLabel="Contraseña"
                  />
                </View>
                <View style={[styles.underline, focusSlot === 'password' && styles.underlineActive]} />
              </View>

              {error ? <Text style={styles.error}>{error}</Text> : null}

              <Pressable
                onPress={() => void submit()}
                disabled={busy}
                hitSlop={comfort.hitSlop}
                accessibilityRole="button"
                accessibilityLabel={busy ? 'Iniciando sesión' : 'Entrar a la aplicación'}
                style={({ pressed }) => [styles.ghostBtn, pressed && styles.ghostBtnPressed, busy && styles.ghostBtnDisabled]}
              >
                <Text style={styles.ghostBtnText}>{busy ? 'Ingresando…' : 'Entrar'}</Text>
              </Pressable>

              <Text style={styles.demoHint}>
                Los datos de prueba ya están escritos. Puede tocar «Entrar» o abrir la flecha de arriba para
                cambiar a médico o tutor (el correo y la clave se completan solos). Más información en
                cuentas_demo_acceso.
              </Text>
            </ScrollView>
          </KeyboardAvoidingView>
        </ResponsiveContainer>
      </SafeAreaView>

      <Modal visible={roleModal} transparent animationType="fade" onRequestClose={() => setRoleModal(false)}>
        <View style={styles.modalRoot}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setRoleModal(false)} />
          <View style={[styles.modalCard, { maxWidth: Math.min(360, r.width - 48) }]}>
            <Text style={styles.modalTitle}>Tipo de usuario</Text>
            {ROLES.map((item) => (
              <Pressable
                key={item.id}
                hitSlop={comfort.hitSlop}
                accessibilityRole="button"
                accessibilityLabel={`Perfil ${item.label}`}
                onPress={() => {
                  const creds = DEMO_LOGIN_BY_ROLE[item.id];
                  setRole(item.id);
                  setEmail(creds.email);
                  setPassword(creds.password);
                  setRoleModal(false);
                  setError(null);
                }}
                style={[styles.modalRow, item.id === role && styles.modalRowActive]}
              >
                <Text style={[styles.modalRowText, item.id === role && styles.modalRowTextActive]}>
                  {item.label}
                </Text>
                {item.id === role ? <Ionicons name="checkmark" size={22} color={ink.text} /> : null}
              </Pressable>
            ))}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0a0a0a' },
  safe: { flex: 1, backgroundColor: 'transparent' },
  flex: { flex: 1 },
  scroll: {
    flexGrow: 1,
    paddingTop: 8,
    paddingBottom: 40,
    alignItems: 'center',
  },
  topMark: {
    alignSelf: 'stretch',
    marginBottom: 8,
  },
  crownDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: ink.line,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  titleMain: {
    color: ink.text,
    fontWeight: '300',
    letterSpacing: 6,
    textAlign: 'center',
    marginBottom: 4,
  },
  titleSub: {
    color: ink.textSoft,
    fontWeight: '400',
    letterSpacing: 3,
    textAlign: 'center',
    marginBottom: 24,
  },
  avatarRing: {
    width: 96,
    height: 96,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: ink.line,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 36,
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  avatarChar: {
    color: ink.text,
    fontWeight: '300',
    fontSize: 38,
  },
  form: {
    alignSelf: 'stretch',
    maxWidth: 400,
    paddingHorizontal: 4,
    marginBottom: 20,
  },
  slotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    minHeight: 56,
  },
  slotIcon: { marginRight: 14 },
  slotValue: {
    flex: 1,
    color: ink.text,
    fontSize: 18,
    fontWeight: '500',
  },
  slotInput: {
    flex: 1,
    color: ink.text,
    fontSize: 18,
    padding: 0,
    margin: 0,
    fontWeight: '500',
  },
  underline: {
    height: 1,
    backgroundColor: ink.line,
    marginTop: -2,
  },
  underlineActive: {
    backgroundColor: ink.lineFocus,
    height: 1.5,
  },
  error: {
    color: ink.danger,
    textAlign: 'center',
    marginBottom: 16,
    maxWidth: 400,
    fontSize: 16,
    lineHeight: 22,
  },
  ghostBtn: {
    marginTop: 8,
    borderWidth: 1,
    borderColor: ink.lineFocus,
    paddingVertical: 18,
    paddingHorizontal: 48,
    minWidth: 240,
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  ghostBtnPressed: {
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  ghostBtnDisabled: { opacity: 0.55 },
  ghostBtnText: {
    color: ink.text,
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: 1,
  },
  demoHint: {
    marginTop: 28,
    textAlign: 'center',
    color: ink.muted,
    fontSize: 14,
    lineHeight: 21,
    maxWidth: 360,
    paddingHorizontal: 12,
  },
  modalRoot: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalCard: {
    width: '100%',
    zIndex: 2,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    backgroundColor: '#161616',
    paddingVertical: 8,
    paddingHorizontal: 6,
  },
  modalTitle: {
    color: ink.muted,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.5,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  modalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 20,
    paddingHorizontal: 16,
    minHeight: 56,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255,255,255,0.08)',
  },
  modalRowActive: {
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  modalRowText: {
    color: ink.text,
    fontSize: 18,
  },
  modalRowTextActive: {
    fontWeight: '600',
  },
});
