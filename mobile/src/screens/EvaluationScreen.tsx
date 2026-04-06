import { useCallback, useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Card } from '../components/ui/Card';
import { ElegantScreenShell } from '../components/ui/ElegantScreenShell';
import { ResponsiveContainer } from '../components/ui/ResponsiveContainer';
import { Field } from '../components/ui/Field';
import { LikertRow } from '../components/ui/LikertRow';
import { PrimaryButton } from '../components/ui/PrimaryButton';
import { loadSurvey, saveSurvey } from '../lib/storage';
import { elegant } from '../theme/elegant';
import { theme } from '../theme';
import type { LikertSurvey } from '../types/models';

export function EvaluationScreen() {
  const [usefulness, setUsefulness] = useState(3);
  const [ease, setEase] = useState(3);
  const [design, setDesign] = useState(3);
  const [motivation, setMotivation] = useState(3);
  const [trust, setTrust] = useState(3);
  const [comments, setComments] = useState('');

  const hydrate = useCallback(async () => {
    const existing = await loadSurvey();
    if (!existing) return;
    setUsefulness(existing.usefulness);
    setEase(existing.easeOfUse);
    setDesign(existing.designClarity);
    setMotivation(existing.motivation);
    setTrust(existing.trustPrivacy);
    setComments(existing.comments ?? '');
  }, []);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  const persist = async () => {
    const payload: LikertSurvey = {
      updatedAt: new Date().toISOString(),
      usefulness,
      easeOfUse: ease,
      designClarity: design,
      motivation,
      trustPrivacy: trust,
      comments: comments.trim() || undefined,
    };
    await saveSurvey(payload);
    Alert.alert('Guardado', 'Evaluación almacenada localmente.');
  };

  const average = ((usefulness + ease + design + motivation + trust) / 5).toFixed(2);

  return (
    <ElegantScreenShell edges={['top']}>
      <ResponsiveContainer>
      <ScrollView style={styles.scrollFlex} contentContainerStyle={styles.page}>
        <Text style={styles.heroTitle}>Evaluación de experiencia</Text>
        <Text style={styles.heroSubtitle}>
          Escala tipo Likert (1–5) inspirada en TAM: utilidad percibida y facilidad de uso, además de
          diseño, motivación y confianza con el manejo de datos.
        </Text>

        <Card tone="elegant">
          <Text style={styles.cardTitle}>Resumen rápido</Text>
          <Text style={styles.muted}>Promedio actual (orientativo): {average} / 5</Text>
          <Text style={styles.muted}>
            Esta información apoya la fase cualitativa del estudio y puede exportarse en etapas
            posteriores con protocolo ético (Resolución 8430 de 1993).
          </Text>
        </Card>

        <Card tone="elegant">
          <LikertRow
            tone="elegant"
            title="Utilidad percibida"
            subtitle="¿La app te ayuda a organizar mediciones y preparar el seguimiento?"
            value={usefulness}
            onChange={setUsefulness}
          />
          <View style={styles.divider} />
          <LikertRow
            tone="elegant"
            title="Facilidad de uso"
            subtitle="¿Puedes completar las tareas sin fricción?"
            value={ease}
            onChange={setEase}
          />
          <View style={styles.divider} />
          <LikertRow
            tone="elegant"
            title="Claridad del diseño"
            subtitle="¿Entiendes etiquetas, jerarquía visual e iconografía?"
            value={design}
            onChange={setDesign}
          />
          <View style={styles.divider} />
          <LikertRow
            tone="elegant"
            title="Motivación / engagement"
            subtitle="¿Te motiva el seguimiento y el progreso educativo?"
            value={motivation}
            onChange={setMotivation}
          />
          <View style={styles.divider} />
          <LikertRow
            tone="elegant"
            title="Confianza y privacidad percibida"
            subtitle="¿Te genera confianza cómo se manejan los datos?"
            value={trust}
            onChange={setTrust}
          />
        </Card>

        <Card tone="elegant">
          <Field
            tone="elegant"
            label="Comentarios abiertos"
            value={comments}
            onChangeText={setComments}
            multiline
            placeholder="Barreras (conectividad rural, lectura, accesibilidad, etc.)"
          />
          <PrimaryButton
            variant="elegantOutline"
            accessibilityLabel="Guardar respuestas de la evaluación"
            onPress={() => void persist()}
          >
            Guardar evaluación
          </PrimaryButton>
        </Card>
      </ScrollView>
      </ResponsiveContainer>
    </ElegantScreenShell>
  );
}

const styles = StyleSheet.create({
  scrollFlex: { flex: 1 },
  page: { gap: 16, paddingTop: theme.space.md, paddingBottom: 36 },
  heroTitle: { fontSize: 24, lineHeight: 32, color: elegant.text, fontWeight: '600', letterSpacing: 0.3 },
  heroSubtitle: { fontSize: 17, lineHeight: 26, color: elegant.textSoft },
  cardTitle: { fontSize: 19, fontWeight: '800', color: elegant.text, marginBottom: 8 },
  muted: { fontSize: 16, lineHeight: 24, color: elegant.muted },
  divider: { height: 1, backgroundColor: elegant.line, marginVertical: 10 },
});
