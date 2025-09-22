import {
  Entity, PrimaryKey, ManyToOne, Property, Index,
} from '@mikro-orm/core';
import { User } from './user.entity';
import { AuthIdentity } from './auth-identity.entity';

@Entity({ tableName: 'refresh_tokens' })
@Index({ name: 'idx_refresh_user', properties: ['user'] })
@Index({ name: 'idx_refresh_identity', properties: ['identity'] })
export class RefreshToken {
  @PrimaryKey()
  id!: number;

  @ManyToOne(() => User)
  user!: User;

  @ManyToOne(() => AuthIdentity, { nullable: true, deleteRule: 'set null' })
  identity?: AuthIdentity | null;

  @Property({ length: 255 })
  tokenHash!: string;

  @Property({ type: 'datetime' })
  expiresAt!: Date;

  @Property({ type: 'datetime', nullable: true })
  revokedAt?: Date;

  @Property({ onCreate: () => new Date() })
  createdAt: Date = new Date();
}
