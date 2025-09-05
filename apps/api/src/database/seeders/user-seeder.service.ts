import { Injectable } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/core';
import * as bcrypt from 'bcrypt';
import { User } from '../../modules/users/entities/user.entity';

@Injectable()
export class UserSeederService {
  constructor(private readonly em: EntityManager) {}

  async seed(): Promise<void> {
    console.log('Seeding users...');

    // Check if admin already exists
    const existingAdmin = await this.em.findOne(User, {
      email: 'admin@fans-platform.com',
    });

    if (existingAdmin) {
      console.log('Admin user already exists, skipping seed...');
      return;
    }

    // Create admin user
    const adminPassword = await bcrypt.hash('Admin123!@#', 12);
    const admin = this.em.create(User, {
      email: 'admin@fans-platform.com',
      password: adminPassword,
      role: 'admin',
      status: 'active',
      verificationStatus: 'fully_verified',
      emailVerifiedAt: new Date(),
      profile: {
        displayName: '系统管理员',
        bio: '粉丝创作者平台系统管理员',
      },
    });

    this.em.persist(admin);
    await this.em.flush();
    console.log('Admin user created: admin@fans-platform.com');

    // Create sample creator user
    const creatorPassword = await bcrypt.hash('Creator123!', 12);
    const creator = this.em.create(User, {
      email: 'creator@example.com',
      password: creatorPassword,
      role: 'creator',
      status: 'active',
      verificationStatus: 'email_verified',
      emailVerifiedAt: new Date(),
      profile: {
        displayName: '示例创作者',
        bio: '这是一个示例创作者账户，用于开发和测试',
        creatorFields: ['音乐', '艺术'],
        socialLinks: {
          website: 'https://example.com',
        },
        location: {
          country: '中国',
          city: '北京',
        },
      },
    });

    this.em.persist(creator);
    await this.em.flush();
    console.log('Sample creator user created: creator@example.com');

    // Create sample fan user
    const fanPassword = await bcrypt.hash('Fan123!', 12);
    const fan = this.em.create(User, {
      email: 'fan@example.com',
      password: fanPassword,
      role: 'fan',
      status: 'active',
      verificationStatus: 'email_verified',
      emailVerifiedAt: new Date(),
      profile: {
        displayName: '示例粉丝',
        bio: '这是一个示例粉丝账户，用于开发和测试',
        location: {
          country: '中国',
          city: '上海',
        },
      },
    });

    this.em.persist(fan);
    await this.em.flush();
    console.log('Sample fan user created: fan@example.com');

    console.log('User seeding completed!');
  }

  async clear(): Promise<void> {
    console.log('Clearing users...');
    await this.em.nativeDelete(User, {});
    console.log('Users cleared!');
  }
}
