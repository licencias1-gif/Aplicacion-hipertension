export type UserRole = 'patient' | 'tutor' | 'doctor';

export type Session = {
  role: UserRole;
  email: string;
  displayName: string;
  /** Identificador estable (demo / futuro backend) para enlaces paciente–tutor. */
  userId: string;
  /** Nombre para mensajes personalizados. */
  givenName: string;
};
