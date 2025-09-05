import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsString,
  IsOptional,
  MinLength,
  MaxLength,
  IsEnum,
  IsObject,
  ValidateNested,
  Matches,
} from 'class-validator';
import { Type } from 'class-transformer';
import { UserRole } from '../entities/user.entity';

class CreateUserProfileDto {
  @ApiPropertyOptional({ description: '用户头像URL', maxLength: 500 })
  @IsString()
  @IsOptional()
  @MaxLength(500)
  avatar?: string;

  @ApiPropertyOptional({ description: '显示名称', maxLength: 50 })
  @IsString()
  @IsOptional()
  @MaxLength(50)
  displayName?: string;

  @ApiPropertyOptional({ description: '个人简介', maxLength: 500 })
  @IsString()
  @IsOptional()
  @MaxLength(500)
  bio?: string;

  @ApiPropertyOptional({
    description: '创作者领域',
    type: [String],
    example: ['音乐', '美术', '写作'],
  })
  @IsOptional()
  @IsString({ each: true })
  creatorFields?: string[];
}

export class CreateUserDto {
  @ApiProperty({ description: '邮箱地址', example: 'user@example.com' })
  @IsEmail({}, { message: '请输入有效的邮箱地址' })
  @MaxLength(255, { message: '邮箱地址长度不能超过255个字符' })
  email: string;

  @ApiPropertyOptional({
    description: '手机号码',
    example: '+86 138 0013 8000',
    maxLength: 20,
  })
  @IsString()
  @IsOptional()
  @MaxLength(20)
  @Matches(/^[\+]?[\s\-\(\)]*([0-9][\s\-\(\)]*){10,}$/, {
    message: '请输入有效的手机号码',
  })
  phone?: string;

  @ApiProperty({
    description: '密码',
    minLength: 8,
    maxLength: 128,
    example: 'SecurePassword123!',
  })
  @IsString()
  @MinLength(8, { message: '密码长度至少8个字符' })
  @MaxLength(128, { message: '密码长度不能超过128个字符' })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, {
    message: '密码必须包含大小写字母、数字和特殊字符',
  })
  password: string;

  @ApiProperty({
    description: '用户角色',
    enum: ['creator', 'fan'],
    default: 'fan',
  })
  @IsEnum(['creator', 'fan'], {
    message: '用户角色只能是 creator 或 fan',
  })
  role: UserRole;

  @ApiPropertyOptional({
    description: '用户资料信息',
    type: CreateUserProfileDto,
  })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => CreateUserProfileDto)
  profile?: CreateUserProfileDto;
}
