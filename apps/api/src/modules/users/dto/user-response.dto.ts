import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';

type UserRole = 'fan' | 'creator' | 'admin';
type UserStatus = 'active' | 'suspended' | 'deleted';
type UserProfile = {
  displayName?: string;
  avatarUrl?: string;
  bio?: string;
};

export class UserResponseDto {
  @ApiProperty({ description: '用户ID', example: 1 })
  id: number;

  @ApiProperty({
    description: '用户状态',
    enum: ['active', 'suspended', 'deleted'],
    example: 'active',
  })
  status: UserStatus;

  @ApiPropertyOptional({
    description: '用户资料信息',
    example: {
      displayName: '创作者小明',
      bio: '音乐制作人，专注于电子音乐创作',
    },
  })
  profile?: UserProfile;

  @ApiProperty({ description: '创建时间' })
  createdAt: Date;

  @ApiProperty({ description: '更新时间' })
  updatedAt: Date;

  // Virtual fields

  @ApiProperty({ description: '显示名称', example: '创作者小明' })
  @Expose()
  get displayName(): string {
    return this.profile?.displayName || '';
  }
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
