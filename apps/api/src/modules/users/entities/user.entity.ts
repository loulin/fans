import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  OneToMany,
} from 'typeorm';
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

@Entity('users')
@Index(['email'], { unique: true })
@Index(['role', 'status'])
@Index(['createdAt'])
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 255, unique: true })
  @Index()
  email: string;

  @Column({ length: 255, nullable: true })
  phone?: string;

  @Column({ length: 255 })
  @Exclude({ toPlainOnly: true })
  password: string;

  @Column({
    type: 'enum',
    enum: ['creator', 'fan', 'admin'],
    default: 'fan',
  })
  role: UserRole;

  @Column({
    type: 'enum',
    enum: ['active', 'inactive', 'suspended'],
    default: 'active',
  })
  status: UserStatus;

  @Column({
    type: 'enum',
    enum: ['unverified', 'email_verified', 'fully_verified'],
    default: 'unverified',
  })
  verificationStatus: VerificationStatus;

  @Column({ type: 'jsonb', nullable: true })
  profile?: UserProfile;

  @Column({ nullable: true })
  @Exclude({ toPlainOnly: true })
  emailVerificationToken?: string;

  @Column({ type: 'timestamp', nullable: true })
  emailVerifiedAt?: Date;

  @Column({ nullable: true })
  @Exclude({ toPlainOnly: true })
  resetPasswordToken?: string;

  @Column({ type: 'timestamp', nullable: true })
  resetPasswordExpiresAt?: Date;

  @Column({ type: 'timestamp', nullable: true })
  lastLoginAt?: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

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
