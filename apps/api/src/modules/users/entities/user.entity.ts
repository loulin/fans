import {
  Entity, PrimaryKey, Property, Index,
} from '@mikro-orm/core';

export interface UserProfile {
  displayName?: string;
  avatarUrl?: string;
  bio?: string;
  categories?: string[];
  socialLinks?: Record<string, string>;
  location?: { country?: string; city?: string };
}

@Entity({ tableName: 'users' })
@Index({ name: 'idx_users_created_at', properties: ['createdAt'] })
export class User {
  @PrimaryKey()
  id!: number;

  @Property({ type: 'jsonb', nullable: true })
  profile?: UserProfile;

  @Property({ default: 'active' })
  status: string = 'active'; // 'active' | 'suspended' | 'deleted'

  @Property({ type: 'datetime', nullable: true })
  deletedAt?: Date;

  @Property({ onCreate: () => new Date() })
  createdAt: Date = new Date();

  @Property({ onUpdate: () => new Date() })
  updatedAt: Date = new Date();
}
