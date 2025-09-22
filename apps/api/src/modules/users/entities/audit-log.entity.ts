import {
  Entity, PrimaryKey, ManyToOne, Property, Index,
} from '@mikro-orm/core';
import { User } from './user.entity';

@Entity({ tableName: 'audit_logs' })
@Index({ name: 'idx_audit_actor', properties: ['actor'] })
@Index({ name: 'idx_audit_created_at', properties: ['createdAt'] })
export class AuditLog {
  @PrimaryKey()
  id!: number;

  @ManyToOne(() => User, { nullable: true, deleteRule: 'set null', fieldName: 'actor_user_id' })
  actor?: User | null;

  @Property({ length: 100 })
  action!: string;

  @Property({ length: 50, nullable: true })
  targetType?: string;

  @Property({ nullable: true })
  targetId?: number;

  @Property({ type: 'jsonb', nullable: true })
  metadata?: Record<string, any>;

  @Property({ onCreate: () => new Date() })
  createdAt: Date = new Date();
}
