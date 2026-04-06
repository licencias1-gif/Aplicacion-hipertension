import type { RiskLevel } from '../types/models';

export type HypertensionAlertTier = 'elevated' | 'stage1' | 'stage2' | 'crisis';

function tierFromRisk(level: RiskLevel): HypertensionAlertTier | null {
  switch (level) {
    case 'elevated':
      return 'elevated';
    case 'stage1':
      return 'stage1';
    case 'stage2':
      return 'stage2';
    case 'crisis':
      return 'crisis';
    default:
      return null;
  }
}

function pick<T>(variants: T[], seed: string): T {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return variants[h % variants.length];
}

/** Títulos cortos según gravedad (tono cercano). */
const TITLES: Record<HypertensionAlertTier, string[]> = {
  elevated: [
    'Un pequeño aviso, {p}',
    '{p}, revisemos tu presión',
    'Algo que vigilar con calma, {p}',
  ],
  stage1: [
    '{p}, tu presión pidió atención',
    'Aviso de seguimiento para ti, {p}',
    '{p}, hoy conviene estar atentos',
  ],
  stage2: [
    '{p}, lectura que no debemos ignorar',
    'Alerta importante, {p}',
    '{p}, prioricemos tu bienestar',
  ],
  crisis: [
    '{p}, necesitamos actuar con rapidez',
    'Alerta prioritaria, {p}',
    '{p}, esto es serio: lean con calma',
  ],
};

const PATIENT_ELEVATED: string[] = [
  '{p}, esta lectura está un poquito por encima de lo ideal. No pasa nada por sentirte preocupada; respira hondo, descansa unos minutos sentada y, si puedes, vuelve a medir más tarde. Estamos contigo.',
  '{p}, hoy tu presión salió un pelín alta. A veces el estrés, el café o no dormir bien influyen. Anota cómo te sientes y sigue las indicaciones de tu médico o enfermera en la próxima visita.',
  '{p}, es un aviso suave: los números subieron un poco. Bebe agua, evita prisas fuertes y recuerda que un valor aislado no define todo tu cuidado. Te queremos bien.',
];

const PATIENT_STAGE1: string[] = [
  '{p}, estos valores ya entran en un rango que conviene vigilar con cariño. Si no tienes síntomas raros, tranquilidad; pero sí anota la medición y coméntala pronto con salud. {t} también recibió un aviso para acompañarte.',
  '{p}, tu presión hoy pidió que le prestáramos atención. Revisa si tomaste la medicación como te indicaron, si dormiste bien y cómo fue tu día. Un mensaje cercano de {t} puede ayudarte a sentirte menos sola.',
  '{p}, no estás sola con esto: la lectura sugiere hipertensión tipo 1. Evita esfuerzos fuertes hoy, prioriza descanso y busca orientación médica si se repite. {t} está informado para estar pendiente.',
];

const PATIENT_STAGE2: string[] = [
  '{p}, estos números son más altos de lo que nos gustaría. Si te sientes mal del pecho, muy mareada o con un dolor fuerte de cabeza, no esperes: busca ayuda de urgencia. Si estás relativamente bien, contacta a tu equipo de salud pronto. {t} sabe lo que pasó.',
  '{p}, hoy tu presión marcó valores que no debemos tomar a la ligera. Siéntate, respira y evita caminar sola si te sientes débil. {t} puede ayudarte a coordinar una consulta o una llamada a tu centro de salud.',
  '{p}, es momento de poner tu salud primero. Estos valores ameritan valoración médica cercana; mientras tanto, calma, hidratación y cero automedicación. {t} recibió el mismo aviso para apoyarte en lo que necesites.',
];

const PATIENT_CRISIS: string[] = [
  '{p}, esta lectura es muy alta. Si tienes dolor en el pecho, falta de aire grave, confusión, habla rara o dolor intenso de cabeza, llama a emergencias o pide que alguien te lleve al servicio de urgencias. No tienes que pasar esto sola. {t} también fue alertado.',
  '{p}, por favor léeme con calma pero sin demora: estos números son de riesgo. Si algo en tu cuerpo no se siente bien, prioriza la urgencia. Si por ahora estás estable, busca valoración médica hoy mismo. {t} puede estar a tu lado en el camino.',
  '{p}, necesitamos cuidarte ya. Valores así pueden ser peligrosos; si aparece cualquier síntoma alarmante, urgencias. Si no hay síntomas, igual debes contactar a tu médico o EPS cuanto antes. {t} está al tanto para no dejarte sola.',
];

const TUTOR_ELEVATED: string[] = [
  '{t}, {p} acaba de registrar una presión un poco elevada. Un mensaje breve y cariñoso —sin asustar— ayuda mucho: pregúntale cómo se siente y si pudo descansar. Tu cercanía cuenta.',
  '{t}, aviso suave: lectura de {p} subió levemente. Puede ser un día pesado; ofrécele escucharla y recordarle hidratación y calma. No sustituye el consejo médico, pero sí el acompañamiento humano.',
  '{t}, {p} tiene una medición en rango de “presión elevada”. Un check-in amable hoy refuerza que no está sola. Anímala a repetir medición en otro momento del día.',
];

const TUTOR_STAGE1: string[] = [
  '{t}, {p} registró valores compatibles con hipertensión tipo 1. Es buen momento para coordinar un recordatorio de consulta o ayudarla a anotar síntomas. Tu rol hace la diferencia.',
  '{t}, la app detectó lecturas de {p} que conviene seguir de cerca. Pregunta con tacto si tomó medicación, cómo durmió y si hay estrés nuevo. Evita juicios; escucha primero.',
  '{t}, {p} necesita que el cuidado sea visible: valores que piden plan con salud. Puedes ayudarle a llamar a su EPS o a preparar preguntas para la próxima cita.',
];

const TUTOR_STAGE2: string[] = [
  '{t}, alerta seria: {p} tiene presión bastante alta. Ayúdale a priorizar contacto con salud pronto; si hay síntomas graves, urgencias. Tu apoyo logístico y emocional es clave.',
  '{t}, los números de {p} no son para esperar demasiado. Si está sola o angustiada, acompáñala en la llamada o el traslado si hace falta. Documenta hora y valores por si el equipo médico pregunta.',
  '{t}, {p} requiere seguimiento médico cercano con estos valores. Refuerza que no está exagerando: el cuerpo pide atención. Mantén la calma tú también para transmitírsela.',
];

const TUTOR_CRISIS: string[] = [
  '{t}, prioridad máxima: {p} tiene una lectura en rango de crisis. Si hay síntomas graves, urgencias ya. Si no hay síntomas visibles, igual debe valoración médica inmediata. Acompáñala; no minimices lo que siente.',
  '{t}, esto es lo más grave de la escala en la app: presión muy alta. Tu presencia puede evitar que se quede sola tomando decisiones. Si dudas, mejor canal de emergencias.',
  '{t}, alerta crítica para {p}. Ayúdale a no quedarse quieta si algo empeora: pecho, respiración, cabeza. El sistema dejó registro local; el siguiente paso es salud profesional, no solo la app.',
];

function fill(template: string, p: string, t: string): string {
  return template.replace(/\{p\}/g, p).replace(/\{t\}/g, t);
}

export function isHypertensionAlertLevel(level: RiskLevel): boolean {
  return level === 'elevated' || level === 'stage1' || level === 'stage2' || level === 'crisis';
}

export function buildHypertensionAlertMessages(
  riskLevel: RiskLevel,
  patientGivenName: string,
  tutorGivenName: string,
  seedId: string,
): { tier: HypertensionAlertTier; title: string; forPatient: string; forTutor: string } | null {
  const tier = tierFromRisk(riskLevel);
  if (!tier) return null;

  const p = patientGivenName.trim() || 'Querida';
  const t = tutorGivenName.trim() || 'Tu tutor';

  const titleTpl = pick(TITLES[tier], seedId);
  const title = fill(titleTpl, p, t);

  let patientPool: string[];
  let tutorPool: string[];
  switch (tier) {
    case 'elevated':
      patientPool = PATIENT_ELEVATED;
      tutorPool = TUTOR_ELEVATED;
      break;
    case 'stage1':
      patientPool = PATIENT_STAGE1;
      tutorPool = TUTOR_STAGE1;
      break;
    case 'stage2':
      patientPool = PATIENT_STAGE2;
      tutorPool = TUTOR_STAGE2;
      break;
    case 'crisis':
      patientPool = PATIENT_CRISIS;
      tutorPool = TUTOR_CRISIS;
      break;
    default:
      return null;
  }

  const forPatient = fill(pick(patientPool, `${seedId}-p`), p, t);
  const forTutor = fill(pick(tutorPool, `${seedId}-t`), p, t);

  return { tier, title, forPatient, forTutor };
}
