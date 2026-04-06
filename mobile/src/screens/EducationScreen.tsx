import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Card } from '../components/ui/Card';
import { ElegantScreenShell } from '../components/ui/ElegantScreenShell';
import { ResponsiveContainer } from '../components/ui/ResponsiveContainer';
import { elegant } from '../theme/elegant';
import { theme } from '../theme';

const PROGRESS_KEY = 'education.progress.v1';

type Module = { id: string; title: string; summary: string; body: string[] };

const MODULES: Module[] = [
  {
    id: 'm1',
    title: 'Hipertensión arterial en autocontrol',
    summary: 'Qué significa y por qué importa medir en casa.',
    body: [
      'La hipertensión suele ser asintomática; el autocontrol ayuda a detectar cambios y mejorar adherencia.',
      'La medición en casa complementa la valoración clínica; no reemplaza diagnóstico ni tratamiento.',
      'Llevar un registro estructurado mejora la comunicación con el equipo de salud.',
    ],
  },
  {
    id: 'm2',
    title: 'Técnica correcta de medición',
    summary: 'Protocolo simple para lecturas confiables.',
    body: [
      'Reposo mínimo 5 minutos, pies en el suelo, espalda apoyada, brazo a la altura del corazón.',
      'No fumar ni tomar cafeína ~30 minutos antes; evitar medir sobre ropa ajustada.',
      'Registrar hora, brazo usado y si tomó medicación según indicación.',
    ],
  },
  {
    id: 'm3',
    title: 'Estilo de vida y factores de riesgo',
    summary: 'Nutrición, sodio, actividad y estrés.',
    body: [
      'Reducir sodio ultra‑procesados; priorizar vegetales, proteína adecuada y hidratación.',
      'Actividad física regular según tolerancia y consejo médico.',
      'Sueño y manejo de estrés impactan la presión; busca apoyo psicosocial cuando aplique.',
    ],
  },
  {
    id: 'm4',
    title: 'Telemonitoreo y ruta de atención',
    summary: 'Cuándo escalar y cómo preparar la consulta.',
    body: [
      'Usa alertas como orientación; busca urgencias si hay dolor torácico, déficit neurológico o disnea severa.',
      'Prepara para telemedicina: lista de medicamentos, síntomas, lecturas recientes y contexto rural/conectividad.',
      'Si la señal es intermitente, registra offline y sincroniza cuando haya red (etapa futura del proyecto).',
    ],
  },
];

export function EducationScreen() {
  const [open, setOpen] = useState<string | null>('m1');
  const [done, setDone] = useState<Record<string, boolean>>({});

  const refresh = useCallback(async () => {
    const raw = await AsyncStorage.getItem(PROGRESS_KEY);
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw) as Record<string, boolean>;
      setDone(parsed);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const completion = useMemo(() => {
    const total = MODULES.length;
    const count = MODULES.filter((m) => done[m.id]).length;
    return { total, count, ratio: total ? count / total : 0 };
  }, [done]);

  const toggle = async (id: string) => {
    setOpen((prev) => (prev === id ? null : id));
  };

  const markDone = async (id: string) => {
    const next = { ...done, [id]: true };
    setDone(next);
    await AsyncStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
  };

  return (
    <ElegantScreenShell edges={['top']}>
      <ResponsiveContainer>
      <ScrollView style={styles.scrollFlex} contentContainerStyle={styles.page}>
        <Text style={styles.heroTitle}>Educación para la salud</Text>
        <Text style={styles.heroSubtitle}>
          Contenidos breves alineados con autogestión de hipertensión y telemonitoreo en contexto rural.
        </Text>

        <Card tone="elegant">
          <Text style={styles.cardTitle}>Progreso formativo (gamificación ligera)</Text>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${Math.round(completion.ratio * 100)}%` }]} />
          </View>
          <Text style={styles.muted}>
            Módulos completados: {completion.count}/{completion.total}. Refuerza lectura y marca
            “Completar” para avanzar metas educativas.
          </Text>
        </Card>

        {MODULES.map((m) => {
          const isOpen = open === m.id;
          return (
            <Card key={m.id} tone="elegant">
              <Pressable onPress={() => void toggle(m.id)}>
                <Text style={styles.moduleTitle}>{m.title}</Text>
                <Text style={styles.muted}>{m.summary}</Text>
              </Pressable>

              {isOpen ? (
                <View style={styles.body}>
                  {m.body.map((line) => (
                    <Text key={line} style={styles.bullet}>
                      • {line}
                    </Text>
                  ))}
                  <Pressable style={styles.markButton} onPress={() => void markDone(m.id)}>
                    <Text style={styles.markText}>{done[m.id] ? 'Completado' : 'Marcar como completado'}</Text>
                  </Pressable>
                </View>
              ) : null}
            </Card>
          );
        })}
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
  cardTitle: { fontSize: 19, fontWeight: '800', color: elegant.text, marginBottom: 10 },
  progressTrack: {
    height: 10,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: { height: 10, backgroundColor: elegant.gold },
  muted: { fontSize: 16, lineHeight: 24, color: elegant.muted },
  moduleTitle: { fontSize: 19, fontWeight: '700', color: elegant.text, marginBottom: 8 },
  body: { marginTop: 14, gap: 10 },
  bullet: { fontSize: 17, lineHeight: 26, color: elegant.text },
  markButton: {
    marginTop: 10,
    alignSelf: 'flex-start',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: elegant.lineFocus,
    backgroundColor: 'transparent',
  },
  markText: { color: elegant.gold, fontWeight: '700', letterSpacing: 0.5, fontSize: 16 },
});
