import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Card } from '../components/ui/Card';
import { ElegantScreenShell } from '../components/ui/ElegantScreenShell';
import { PrimaryButton } from '../components/ui/PrimaryButton';
import { ResponsiveContainer } from '../components/ui/ResponsiveContainer';
import { useAuth } from '../context/AuthContext';
import { elegant } from '../theme/elegant';
import { theme } from '../theme';

export function ComplianceScreen() {
  const { signOut } = useAuth();
  return (
    <ElegantScreenShell edges={['top']}>
      <ResponsiveContainer>
      <ScrollView style={styles.scrollFlex} contentContainerStyle={styles.page}>
        <Text style={styles.heroTitle}>Cumplimiento y transparencia</Text>
        <Text style={styles.heroSubtitle}>
          Alineación con el marco del documento de investigación: salud digital, telemedicina,
          protección de datos y ética.
        </Text>

        <Card tone="elegant">
          <Text style={styles.cardTitle}>No es dispositivo médico certificado</Text>
          <Text style={styles.body}>
            Este software es un apoyo educativo y de registro. No diagnostica, no prescribe ni
            sustituye la valoración profesional. Ante síntomas graves, acude a servicios de
            urgencias.
          </Text>
        </Card>

        <Card tone="elegant">
          <Text style={styles.cardTitle}>Ley 1581 de 2012 (habeas data)</Text>
          <Text style={styles.body}>
            Los datos de salud son sensibles. Este prototipo almacena información localmente en el
            dispositivo. Cualquier transferencia futura a un servidor debe cumplir finalidad
            informada, minimización, seguridad y derechos ARCO.
          </Text>
        </Card>

        <Card tone="elegant">
          <Text style={styles.cardTitle}>Resolución 2654 de 2019 (telesalud / telemedicina)</Text>
          <Text style={styles.body}>
            Las funciones de acompañamiento remoto deben integrarse con un actor de salud
            habilitado, flujos clínicos definidos y trazabilidad. La versión actual se limita a
            educación y registro personal.
          </Text>
        </Card>

        <Card tone="elegant">
          <Text style={styles.cardTitle}>Resolución 8430 de 1993 (investigación en humanos)</Text>
          <Text style={styles.body}>
            Para entrevistas, encuestas y pruebas con participantes se requiere consentimiento
            informado, análisis de riesgo y protocolos institucionales. Este módulo técnico solo
            facilita herramientas; el cumplimiento ético es responsabilidad del equipo de
            investigación.
          </Text>
        </Card>

        <Card tone="elegant">
          <Text style={styles.cardTitle}>Contexto rural (conectividad)</Text>
          <Text style={styles.body}>
            El diseño prevé registrar sin conexión (persistencia local). Sincronización remota y
            modelos predictivos entran en fases posteriores según factibilidad técnica y legal.
          </Text>
        </Card>

        <Card tone="elegant">
          <Text style={styles.cardTitle}>Sesión</Text>
          <Text style={styles.body}>
            Cierra sesión si compartes el dispositivo o finalizas la jornada de autocontrol.
          </Text>
          <PrimaryButton
            variant="elegantOutline"
            accessibilityLabel="Cerrar sesión de la aplicación"
            onPress={() => void signOut()}
          >
            Cerrar sesión
          </PrimaryButton>
        </Card>

        <View style={{ height: 24 }} />
      </ScrollView>
      </ResponsiveContainer>
    </ElegantScreenShell>
  );
}

const styles = StyleSheet.create({
  scrollFlex: { flex: 1 },
  page: { gap: 16, paddingTop: theme.space.md, paddingBottom: 32 },
  heroTitle: { fontSize: 24, lineHeight: 32, color: elegant.text, fontWeight: '600', letterSpacing: 0.3 },
  heroSubtitle: { fontSize: 17, lineHeight: 26, color: elegant.textSoft },
  cardTitle: { fontSize: 19, fontWeight: '800', color: elegant.text, marginBottom: 10 },
  body: { fontSize: 17, lineHeight: 26, color: elegant.text },
});
