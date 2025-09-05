import type { UserRole, UserStatus } from '../enums';

export interface User {
  readonly id: number;
  email: string;
  username: string;
  role: UserRole;
  status: UserStatus;
  profile: UserProfile;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  emailVerifiedAt?: Date | null;
  lastLoginAt?: Date | null;
}

export interface UserProfile {
  readonly id: number;
  userId: number;
  displayName: string;
  avatar?: string | null;
  bio?: string | null;
  website?: string | null;
  location?: string | null;
  socialLinks?: SocialLinks | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface SocialLinks {
  twitter?: string;
  instagram?: string;
  youtube?: string;
  tiktok?: string;
  weibo?: string;
  wechat?: string;
}

export interface CreateUserDto {
  email: string;
  username: string;
  password: string;
  role?: UserRole;
  profile?: Partial<CreateUserProfileDto>;
}

export interface CreateUserProfileDto {
  displayName: string;
  bio?: string;
  website?: string;
  location?: string;
  socialLinks?: Partial<SocialLinks>;
}

export interface UpdateUserDto {
  username?: string;
  email?: string;
  status?: UserStatus;
  profile?: Partial<UpdateUserProfileDto>;
}

export interface UpdateUserProfileDto {
  displayName?: string;
  bio?: string;
  website?: string;
  location?: string;
  socialLinks?: Partial<SocialLinks>;
}

export interface UserQueryDto {
  page?: number;
  limit?: number;
  search?: string;
  role?: UserRole;
  status?: UserStatus;
  sortBy?: 'createdAt' | 'updatedAt' | 'username' | 'email';
  sortOrder?: 'ASC' | 'DESC';
}
