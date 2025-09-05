import { Entity, PrimaryKey, Property, Enum, Index, OneToMany, Collection } from '@mikro-orm/core';
import { Exclude } from 'class-transformer';

export type UserRole = 'creator' | 'fan' | 'admin';
export type UserStatus = 'active' | 'inactive' | 'suspended';
export type VerificationStatus = 'unverified' | 'email_verified' | 'fully_verified';

export interface UserProfile {
  avatar?: string;
  displayName?: string;
  bio?: string;
  creatorFields?: string[];
  socialLinks?: {
    website?: string;
    twitter?: string;
    instagram?: string;
    youtube?: string;
  };
  location?: {
    country?: string;
    city?: string;
  };
}

@Entity({ tableName: 'users' })
@Index({ name: 'idx_users_email', properties: ['email'] })
@Index({ name: 'idx_users_role_status', properties: ['role', 'status'] })
@Index({ name: 'idx_users_created_at', properties: ['createdAt'] })
@Index({ name: 'idx_users_email_verification_token', properties: ['emailVerificationToken'] })
@Index({ name: 'idx_users_reset_password_token', properties: ['resetPasswordToken'] })
export class User {
  @PrimaryKey()
  id: number;

  @Property({ unique: true, length: 255 })
  email: string;

  @Property({ nullable: true, length: 255 })
  phone?: string;

  @Property({ length: 255 })
  @Exclude({ toPlainOnly: true })
  password: string;

  @Enum({ items: ['creator', 'fan', 'admin'], default: 'fan' })
  role: UserRole;

  @Enum({ items: ['active', 'inactive', 'suspended'], default: 'active' })
  status: UserStatus;

  @Enum({ items: ['unverified', 'email_verified', 'fully_verified'], default: 'unverified' })
  verificationStatus: VerificationStatus;

  @Property({ type: 'jsonb', nullable: true })
  profile?: UserProfile;

  @Property({ nullable: true })
  @Exclude({ toPlainOnly: true })
  emailVerificationToken?: string;

  @Property({ type: 'datetime', nullable: true })
  emailVerifiedAt?: Date;

  @Property({ nullable: true })
  @Exclude({ toPlainOnly: true })
  resetPasswordToken?: string;

  @Property({ type: 'datetime', nullable: true })
  resetPasswordExpiresAt?: Date;

  @Property({ type: 'datetime', nullable: true })
  lastLoginAt?: Date;

  @Property({ onCreate: () => new Date() })
  createdAt: Date = new Date();

  @Property({ onUpdate: () => new Date() })
  updatedAt: Date = new Date();

  // Relations will be added when other entities are created
  // @OneToMany(() => Project, (project) => project.creator)
  // projects?: Project[];

  // @OneToMany(() => Order, (order) => order.user)
  // orders?: Order[];

  // Virtual fields
  get isCreator(): boolean {
    return this.role === 'creator';
  }

  get isFan(): boolean {
    return this.role === 'fan';
  }

  get isAdmin(): boolean {
    return this.role === 'admin';
  }

  get isEmailVerified(): boolean {
    return this.verificationStatus !== 'unverified';
  }

  get isFullyVerified(): boolean {
    return this.verificationStatus === 'fully_verified';
  }

  get displayName(): string {
    return this.profile?.displayName || this.email.split('@')[0];
  }
}
