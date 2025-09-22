import {
  Entity, PrimaryKey, ManyToOne, Property, Index,
} from '@mikro-orm/core';
import { User } from './user.entity';

export type CreatorApplicationStatus = 'submitted' | 'in_review' | 'approved' | 'rejected';
export type CreatorApplicationType = 'new_creator' | 'upgrade';

@Entity({ tableName: 'creator_applications' })
@Index({ name: 'idx_creator_app_user', properties: ['user'] })
@Index({ name: 'idx_creator_app_status', properties: ['status'] })
export class CreatorApplication {
  @PrimaryKey()
  id!: number;

  @ManyToOne(() => User, { deleteRule: 'cascade' })
  user!: User;

  @Property({ columnType: 'varchar(20)', default: 'new_creator' })
  applicationType: CreatorApplicationType = 'new_creator';

  @Property({ columnType: 'varchar(20)', default: 'submitted' })
  status: CreatorApplicationStatus = 'submitted';

  @Property({ type: 'jsonb' })
  form!: Record<string, unknown>;

  @ManyToOne(() => User, { nullable: true, deleteRule: 'set null' })
  reviewer?: User | null;

  @Property({ type: 'text', nullable: true })
  reviewNotes?: string;

  @Property({ type: 'datetime', nullable: true })
  decisionAt?: Date;

  @Property({ onCreate: () => new Date() })
  createdAt: Date = new Date();

  @Property({ onCreate: () => new Date(), onUpdate: () => new Date() })
  updatedAt: Date = new Date();
}
