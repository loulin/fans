import { Injectable } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/core';
import argon2 from 'argon2';
import { User } from '../../modules/users/entities/user.entity';
import { AuthIdentity } from '../../modules/users/entities/auth-identity.entity';
import { UserRoleEntity } from '../../modules/users/entities/user-role.entity';

@Injectable()
export class UserSeederService {
  constructor(private readonly em: EntityManager) {}

  async seed(): Promise<void> {
    console.log('Seeding identity/auth users...');

    const admin = this.em.create(User, { profile: { displayName: '系统管理员' } });
    this.em.persist(admin);
    await this.em.flush();
    this.em.persist(this.em.create(UserRoleEntity, { user: admin, role: 'admin' }));
    this.em.persist(this.em.create(UserRoleEntity, { user: admin, role: 'fan' }));
    const adminHash = await argon2.hash('Admin123!@#', { type: argon2.argon2id });
    this.em.persist(
      this.em.create(AuthIdentity, {
        user: admin,
        provider: 'password',
        identifier: 'admin@fans-platform.com',
        secretHash: adminHash,
        verified: true,
      }),
    );
    await this.em.flush();
    console.log('Admin identity created: admin@fans-platform.com');
  }

  async clear(): Promise<void> {
    console.log('Clearing users/identities...');
    await this.em.nativeDelete(AuthIdentity, {});
    await this.em.nativeDelete(UserRoleEntity, {});
    await this.em.nativeDelete(User, {});
    console.log('Users/identities cleared!');
  }
}
