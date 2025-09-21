import { Seeder } from '@mikro-orm/seeder';
import type { EntityManager } from '@mikro-orm/core';
import argon2 from 'argon2';
import { User } from '../../modules/users/entities/user.entity';
import { AuthIdentity } from '../../modules/users/entities/auth-identity.entity';
import { UserRoleEntity } from '../../modules/users/entities/user-role.entity';

export class DatabaseSeeder extends Seeder {
  async run(em: EntityManager): Promise<void> {
    console.log('🌱 Running database seeders (identity/auth)...');

    // Admin
    const admin = em.create(User, {
      profile: { displayName: '系统管理员' },
      status: 'active',
    });
    em.persist(admin);
    await em.flush();

    em.persist(em.create(UserRoleEntity, { user: admin, role: 'admin' }));
    const adminHash = await argon2.hash('Admin123!@#', { type: argon2.argon2id });
    em.persist(
      em.create(AuthIdentity, {
        user: admin,
        provider: 'password',
        identifier: 'admin@fans-platform.com'.toLowerCase(),
        secretHash: adminHash,
        verified: true,
        metadata: { primary: true },
      }),
    );

    // Creator
    const creator = em.create(User, {
      profile: { displayName: '示例创作者' },
      status: 'active',
    });
    em.persist(creator);
    await em.flush();
    em.persist(em.create(UserRoleEntity, { user: creator, role: 'creator' }));
    const creatorHash = await argon2.hash('Creator123!', { type: argon2.argon2id });
    em.persist(
      em.create(AuthIdentity, {
        user: creator,
        provider: 'password',
        identifier: 'creator@example.com'.toLowerCase(),
        secretHash: creatorHash,
        verified: true,
        metadata: { primary: true },
      }),
    );

    // Fan
    const fan = em.create(User, {
      profile: { displayName: '示例粉丝' },
      status: 'active',
    });
    em.persist(fan);
    await em.flush();
    em.persist(em.create(UserRoleEntity, { user: fan, role: 'fan' }));
    const fanHash = await argon2.hash('Fan123!', { type: argon2.argon2id });
    em.persist(
      em.create(AuthIdentity, {
        user: fan,
        provider: 'password',
        identifier: 'fan@example.com'.toLowerCase(),
        secretHash: fanHash,
        verified: true,
        metadata: { primary: true },
      }),
    );

    await em.flush();

    console.log('✅ Database seeding completed successfully!');
    console.log('📊 Created identities:');
    console.log('  👑 Admin: admin@fans-platform.com (password: Admin123!@#)');
    console.log('  🎨 Creator: creator@example.com (password: Creator123!)');
    console.log('  💝 Fan: fan@example.com (password: Fan123!)');
  }
}
