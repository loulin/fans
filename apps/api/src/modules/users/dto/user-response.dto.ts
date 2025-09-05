import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Exclude, Expose, Type } from 'class-transformer';
import { UserRole, UserStatus, VerificationStatus, UserProfile } from '../entities/user.entity';

export class UserResponseDto {
  @ApiProperty({ description: '用户ID', example: 1 })
  id: number;

  @ApiProperty({ description: '邮箱地址', example: 'user@example.com' })
  email: string;

  @ApiPropertyOptional({ description: '手机号码', example: '+86 138 0013 8000' })
  phone?: string;

  @ApiProperty({
    description: '用户角色',
    enum: ['creator', 'fan', 'admin'],
    example: 'fan',
  })
  role: UserRole;

  @ApiProperty({
    description: '用户状态',
    enum: ['active', 'inactive', 'suspended'],
    example: 'active',
  })
  status: UserStatus;

  @ApiProperty({
    description: '验证状态',
    enum: ['unverified', 'email_verified', 'fully_verified'],
    example: 'email_verified',
  })
  verificationStatus: VerificationStatus;

  @ApiPropertyOptional({
    description: '用户资料信息',
    example: {
      displayName: '创作者小明',
      bio: '音乐制作人，专注于电子音乐创作',
      creatorFields: ['音乐', '电子'],
    },
  })
  profile?: UserProfile;

  @ApiPropertyOptional({ description: '邮箱验证时间' })
  emailVerifiedAt?: Date;

  @ApiPropertyOptional({ description: '最后登录时间' })
  lastLoginAt?: Date;

  @ApiProperty({ description: '创建时间' })
  createdAt: Date;

  @ApiProperty({ description: '更新时间' })
  updatedAt: Date;

  // Virtual fields
  @ApiProperty({ description: '是否为创作者', example: false })
  @Expose()
  get isCreator(): boolean {
    return this.role === 'creator';
  }

  @ApiProperty({ description: '是否为粉丝', example: true })
  @Expose()
  get isFan(): boolean {
    return this.role === 'fan';
  }

  @ApiProperty({ description: '是否为管理员', example: false })
  @Expose()
  get isAdmin(): boolean {
    return this.role === 'admin';
  }

  @ApiProperty({ description: '邮箱是否已验证', example: true })
  @Expose()
  get isEmailVerified(): boolean {
    return this.verificationStatus !== 'unverified';
  }

  @ApiProperty({ description: '是否完全验证', example: false })
  @Expose()
  get isFullyVerified(): boolean {
    return this.verificationStatus === 'fully_verified';
  }

  @ApiProperty({ description: '显示名称', example: '创作者小明' })
  @Expose()
  get displayName(): string {
    return this.profile?.displayName || this.email.split('@')[0];
  }

  // Exclude sensitive fields
  @Exclude()
  password: string;

  @Exclude()
  emailVerificationToken?: string;

  @Exclude()
  resetPasswordToken?: string;

  @Exclude()
  resetPasswordExpiresAt?: Date;
}

export class PaginatedUsersResponseDto {
  @ApiProperty({ type: [UserResponseDto], description: '用户列表' })
  @Type(() => UserResponseDto)
  items: UserResponseDto[];

  @ApiProperty({ description: '总数量', example: 100 })
  total: number;

  @ApiProperty({ description: '当前页码', example: 1 })
  page: number;

  @ApiProperty({ description: '每页数量', example: 10 })
  limit: number;

  @ApiProperty({ description: '总页数', example: 10 })
  totalPages: number;
}
