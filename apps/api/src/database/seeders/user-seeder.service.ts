import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../../modules/users/entities/user.entity';

@Injectable()
export class UserSeederService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async seed(): Promise<void> {
    console.log('Seeding users...');

    // Check if admin already exists
    const existingAdmin = await this.userRepository.findOne({
      where: { email: 'admin@fans-platform.com' },
    });

    if (existingAdmin) {
      console.log('Admin user already exists, skipping seed...');
      return;
    }

    // Create admin user
    const adminPassword = await bcrypt.hash('Admin123!@#', 12);
    const admin = this.userRepository.create({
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

    await this.userRepository.save(admin);
    console.log('Admin user created: admin@fans-platform.com');

    // Create sample creator user
    const creatorPassword = await bcrypt.hash('Creator123!', 12);
    const creator = this.userRepository.create({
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

    await this.userRepository.save(creator);
    console.log('Sample creator user created: creator@example.com');

    // Create sample fan user
    const fanPassword = await bcrypt.hash('Fan123!', 12);
    const fan = this.userRepository.create({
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

    await this.userRepository.save(fan);
    console.log('Sample fan user created: fan@example.com');

    console.log('User seeding completed!');
  }

  async clear(): Promise<void> {
    console.log('Clearing users...');
    await this.userRepository.clear();
    console.log('Users cleared!');
  }
}
