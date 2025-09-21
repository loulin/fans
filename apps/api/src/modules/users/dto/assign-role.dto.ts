import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsString } from 'class-validator';
import { USER_ROLES, type UserRole } from '../user-roles.constant';

export class AssignRoleDto {
  @ApiProperty({ description: '角色', enum: USER_ROLES })
  @IsString()
  @IsIn(USER_ROLES)
  role!: UserRole;
}
