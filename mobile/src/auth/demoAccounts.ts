import type { UserRole } from './types';

type DemoAccount = {
  /** Identificador estable en demo (vinculación local paciente–tutor). */
  userId: string;
  /** Nombre corto para mensajes personalizados. */
  givenName: string;
  password: string;
  displayName: string;
  role: UserRole;
  /** Correo del tutor enlazado (solo paciente demo). */
  linkedTutorEmail?: string;
  /** Correo del paciente enlazado (solo tutor demo). */
  linkedPatientEmail?: string;
};

/**
 * Cuentas de demostración (sin backend). Sustituir por API / OAuth en producción.
 * La contraseña es distinta por rol para evitar confusiones en pruebas de campo.
 */
export const DEMO_ACCOUNTS: Record<string, DemoAccount> = {
  'paciente@demo.local': {
    userId: 'UMB-DEMO-P-001',
    givenName: 'María',
    password: 'Paciente2026!',
    displayName: 'Paciente (demostración)',
    role: 'patient',
    linkedTutorEmail: 'tutor@demo.local',
  },
  'tutor@demo.local': {
    userId: 'UMB-DEMO-T-001',
    givenName: 'Carlos',
    password: 'Tutor2026!',
    displayName: 'Tutor académico (demostración)',
    role: 'tutor',
    linkedPatientEmail: 'paciente@demo.local',
  },
  'medico@demo.local': {
    userId: 'UMB-DEMO-M-001',
    givenName: 'Dra. Vega',
    password: 'Medico2026!',
    displayName: 'Profesional de salud (demostración)',
    role: 'doctor',
  },
};

/** Referencia explícita del par paciente–tutor en demostración. */
export const DEMO_LINK_PATIENT_TUTOR = {
  patientUserId: DEMO_ACCOUNTS['paciente@demo.local'].userId,
  tutorUserId: DEMO_ACCOUNTS['tutor@demo.local'].userId,
} as const;

/** Credenciales demo por rol: precarga del formulario y autocompletado al cambiar el tipo de usuario. */
export const DEMO_LOGIN_BY_ROLE: Record<UserRole, { email: string; password: string }> = {
  patient: { email: 'paciente@demo.local', password: 'Paciente2026!' },
  tutor: { email: 'tutor@demo.local', password: 'Tutor2026!' },
  doctor: { email: 'medico@demo.local', password: 'Medico2026!' },
};

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function getDemoAccountByEmail(email: string): DemoAccount | undefined {
  return DEMO_ACCOUNTS[normalizeEmail(email)];
}
