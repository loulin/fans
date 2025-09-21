import { Entity, ManyToOne, Property } from '@mikro-orm/core';
import { User } from './user.entity';
import type { UserRole } from '../user-roles.constant';

@Entity({ tableName: 'user_roles' })
export class UserRoleEntity {
  @ManyToOne(() => User, { primary: true, deleteRule: 'cascade' })
  user!: User;

  @Property({ primary: true })
  role!: UserRole; // 'fan' | 'creator' | 'admin' | 'ops'

  @Property({ onCreate: () => new Date() })
  createdAt: Date = new Date();
}
