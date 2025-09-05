import { SetMetadata } from '@nestjs/common';

export type Role = 'admin' | 'creator' | 'fan';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
export const UseRoles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
