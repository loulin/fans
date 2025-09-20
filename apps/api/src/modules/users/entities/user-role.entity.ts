import {
  Entity,
  ManyToOne,
  PrimaryKeyProp,
  Property,
  PrimaryKeyType,
  Enum,
  Unique,
} from '@mikro-orm/core';
import { User } from './user.entity';

@Entity({ tableName: 'user_roles' })
export class UserRoleEntity {
  @ManyToOne(() => User, { primary: true, onDelete: 'cascade' })
  user!: User;

  @Property({ primary: true })
  role!: string; // 'fan' | 'creator' | 'admin' | 'ops'

  @Property({ onCreate: () => new Date() })
  createdAt: Date = new Date();

  [PrimaryKeyType]?: [number, string];
}
