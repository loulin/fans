import { Entity, OneToOne, Property } from '@mikro-orm/core';
import { User } from './user.entity';

@Entity({ tableName: 'creator_profiles' })
export class CreatorProfile {
  @OneToOne(() => User, { primary: true, owner: true, deleteRule: 'cascade' })
  user!: User;

  @Property({ default: 'newcomer' })
  tier: string = 'newcomer'; // 'newcomer' | 'growing' | 'elite' | 'star'

  @Property({ default: 'draft' })
  status: string = 'draft'; // 'draft' | 'in_review' | 'approved' | 'suspended'

  @Property({ type: 'text', nullable: true })
  bio?: string;

  @Property({ type: 'text[]', nullable: true })
  categories?: string[];

  @Property({ type: 'jsonb', nullable: true })
  portfolio?: Record<string, unknown>;

  @Property({ type: 'jsonb', nullable: true })
  socialLinks?: Record<string, string>;

  @Property({ onCreate: () => new Date() })
  createdAt: Date = new Date();

  @Property({ onUpdate: () => new Date() })
  updatedAt: Date = new Date();
}
