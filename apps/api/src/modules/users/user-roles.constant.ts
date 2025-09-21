export const USER_ROLES = ['fan', 'creator', 'admin', 'ops'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const REGISTRABLE_ROLES = ['fan', 'creator'] as const;
export type RegistrableRole = (typeof REGISTRABLE_ROLES)[number];

export function isUserRole(role: string): role is UserRole {
  return (USER_ROLES as readonly string[]).includes(role);
}

export function isRegistrableRole(role: string): role is RegistrableRole {
  return (REGISTRABLE_ROLES as readonly string[]).includes(role);
}
