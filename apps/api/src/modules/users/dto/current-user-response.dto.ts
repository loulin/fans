import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { UserProfile } from '../entities/user.entity';
import { USER_ROLES, type UserRole } from '../user-roles.constant';

export class CurrentUserResponseDto {
  @ApiProperty({ description: '用户ID' })
  id!: number;

  @ApiProperty({ description: '用户状态', enum: ['active', 'suspended', 'deleted'] })
  status!: string;

  @ApiProperty({ isArray: true, enum: USER_ROLES })
  roles!: UserRole[];

  @ApiPropertyOptional({ description: '用户资料' })
  profile?: UserProfile;
}
