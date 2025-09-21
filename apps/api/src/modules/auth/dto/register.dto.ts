import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsIn,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  IsObject,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { RegisterProfileDto } from './register-profile.dto';
import { REGISTRABLE_ROLES, type RegistrableRole } from '../../users/user-roles.constant';

export class RegisterDto {
  @ApiProperty({ enum: ['password', 'phone', 'email', 'wechat'] })
  @IsIn(['password', 'phone', 'email', 'wechat'])
  provider!: 'password' | 'phone' | 'email' | 'wechat';

  @ApiProperty({ description: '标识符：邮箱/手机号(归一化)/微信code 等' })
  @IsString()
  @MaxLength(255)
  identifier!: string;

  @ApiProperty({ description: '注册角色', enum: REGISTRABLE_ROLES })
  @IsString()
  @IsIn(REGISTRABLE_ROLES)
  role!: RegistrableRole;

  @ApiPropertyOptional({ description: '密码或验证码/临时票据' })
  @IsString()
  @IsOptional()
  @MinLength(6)
  @MaxLength(128)
  credential?: string;

  @ApiPropertyOptional({ type: RegisterProfileDto })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => RegisterProfileDto)
  profile?: RegisterProfileDto;
}
