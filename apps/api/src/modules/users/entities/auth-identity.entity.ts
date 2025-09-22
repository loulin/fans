import {
  Entity, PrimaryKey, Property, ManyToOne, Unique, Index,
} from '@mikro-orm/core';
import { User } from './user.entity';

// provider: 'password' | 'phone' | 'email' | 'wechat' | 'qq'

@Entity({ tableName: 'auth_identities' })
@Unique({ properties: ['provider', 'identifier'] })
@Index({ name: 'idx_auth_user', properties: ['user'] })
@Index({ name: 'idx_auth_provider', properties: ['provider'] })
export class AuthIdentity {
  @PrimaryKey()
  id!: number;

  @ManyToOne(() => User)
  user!: User;

  @Property({ length: 20 })
  provider!: string;

  @Property({ length: 255 })
  identifier!: string; // normalized email/phone (E.164)/wechat openid/unionid

  @Property({ nullable: true, length: 255 })
  secretHash?: string; // only for provider='password'

  @Property({ default: false })
  verified: boolean = false;

  @Property({ type: 'jsonb', nullable: true })
  metadata?: Record<string, any>;

  @Property({ type: 'datetime', nullable: true })
  lastLoginAt?: Date;

  @Property({ onCreate: () => new Date() })
  createdAt: Date = new Date();

  @Property({ onUpdate: () => new Date() })
  updatedAt: Date = new Date();
}
