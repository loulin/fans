import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserProfileDto } from './user-profile.dto';

export class UserInfoDto {
  @ApiProperty({ description: '用户ID', example: 1 })
  id!: number;

  @ApiPropertyOptional({ description: '用户资料', type: UserProfileDto })
  profile?: UserProfileDto;

  @ApiProperty({
    description: '用户状态',
    enum: ['active', 'suspended', 'deleted'],
    example: 'active',
  })
  status!: string;

  @ApiProperty({ description: '创建时间', example: '2025-01-01T00:00:00.000Z' })
  createdAt!: string;

  @ApiProperty({ description: '更新时间', example: '2025-01-01T00:00:00.000Z' })
  updatedAt!: string;
}
