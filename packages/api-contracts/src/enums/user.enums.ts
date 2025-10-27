export enum UserRole {
  Patient = 'patient',
  Doctor = 'doctor',
  Admin = 'admin',
}

export const USER_ROLES = ['patient', 'doctor', 'admin'] as const;
export type UserRoleType = (typeof USER_ROLES)[number];
