import { Seeder } from '@mikro-orm/seeder';
import type { EntityManager } from '@mikro-orm/core';
import * as bcrypt from 'bcrypt';
import { User } from '../../modules/users/entities/user.entity';

export class DatabaseSeeder extends Seeder {
  async run(em: EntityManager): Promise<void> {
    console.log('🌱 Running database seeders...');

    // Check if admin already exists
    const existingAdmin = await em.findOne(User, {
      email: 'admin@fans-platform.com',
    });

    if (existingAdmin) {
      console.log('👤 Admin user already exists, skipping user seeding...');
      return;
    }

    // Create admin user
    console.log('👤 Creating admin user...');
    const adminPassword = await bcrypt.hash('Admin123!@#', 12);
    const admin = em.create(User, {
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

    em.persist(admin);

    // Create sample creator user
    console.log('🎨 Creating sample creator user...');
    const creatorPassword = await bcrypt.hash('Creator123!', 12);
    const creator = em.create(User, {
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

    em.persist(creator);

    // Create sample fan user
    console.log('💝 Creating sample fan user...');
    const fanPassword = await bcrypt.hash('Fan123!', 12);
    const fan = em.create(User, {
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

    em.persist(fan);

    // Additional development users for testing
    if (process.env.NODE_ENV === 'development') {
      console.log('🧪 Creating additional test users for development...');

      // Test creator with more complex profile
      const testCreatorPassword = await bcrypt.hash('TestCreator123!', 12);
      const testCreator = em.create(User, {
        email: 'test-creator@dev.com',
        password: testCreatorPassword,
        role: 'creator',
        status: 'active',
        verificationStatus: 'fully_verified',
        emailVerifiedAt: new Date(),
        profile: {
          displayName: '测试创作者Pro',
          bio: '专业创作者账户，包含完整的社交链接和创作领域',
          creatorFields: ['音乐制作', '视频编辑', '平面设计', '摄影'],
          socialLinks: {
            website: 'https://test-creator.dev',
            twitter: 'https://twitter.com/testcreator',
            instagram: 'https://instagram.com/testcreator',
            youtube: 'https://youtube.com/c/testcreator',
          },
          location: {
            country: '中国',
            city: '深圳',
          },
        },
      });

      em.persist(testCreator);

      // Test fan with preferences
      const testFanPassword = await bcrypt.hash('TestFan123!', 12);
      const testFan = em.create(User, {
        email: 'test-fan@dev.com',
        password: testFanPassword,
        role: 'fan',
        status: 'active',
        verificationStatus: 'email_verified',
        emailVerifiedAt: new Date(),
        profile: {
          displayName: '测试粉丝VIP',
          bio: '活跃的粉丝用户，支持多位创作者',
          location: {
            country: '中国',
            city: '广州',
          },
        },
      });

      em.persist(testFan);
    }

    await em.flush();

    console.log('✅ Database seeding completed successfully!');
    console.log('📊 Created users:');
    console.log('  👑 Admin: admin@fans-platform.com (password: Admin123!@#)');
    console.log('  🎨 Creator: creator@example.com (password: Creator123!)');
    console.log('  💝 Fan: fan@example.com (password: Fan123!)');

    if (process.env.NODE_ENV === 'development') {
      console.log('  🧪 Test Creator: test-creator@dev.com (password: TestCreator123!)');
      console.log('  🧪 Test Fan: test-fan@dev.com (password: TestFan123!)');
    }
  }
}
