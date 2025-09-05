import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsOptional, IsEnum, IsString, MaxLength, IsObject, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { CreateUserDto } from './create-user.dto';
import { UserStatus, VerificationStatus } from '../entities/user.entity';

class UpdateUserProfileDto {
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

  @ApiPropertyOptional({
    description: '社交媒体链接',
    example: {
      website: 'https://example.com',
      twitter: 'https://twitter.com/username',
    },
  })
  @IsOptional()
  @IsObject()
  socialLinks?: {
    website?: string;
    twitter?: string;
    instagram?: string;
    youtube?: string;
  };

  @ApiPropertyOptional({
    description: '地理位置信息',
    example: { country: '中国', city: '北京' },
  })
  @IsOptional()
  @IsObject()
  location?: {
    country?: string;
    city?: string;
  };
}

export class UpdateUserDto extends PartialType(CreateUserDto) {
  @ApiPropertyOptional({
    description: '用户状态',
    enum: ['active', 'inactive', 'suspended'],
  })
  @IsOptional()
  @IsEnum(['active', 'inactive', 'suspended'], {
    message: '用户状态只能是 active, inactive 或 suspended',
  })
  status?: UserStatus;

  @ApiPropertyOptional({
    description: '验证状态',
    enum: ['unverified', 'email_verified', 'fully_verified'],
  })
  @IsOptional()
  @IsEnum(['unverified', 'email_verified', 'fully_verified'], {
    message: '验证状态只能是 unverified, email_verified 或 fully_verified',
  })
  verificationStatus?: VerificationStatus;

  @ApiPropertyOptional({
    description: '用户资料信息',
    type: UpdateUserProfileDto,
  })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => UpdateUserProfileDto)
  profile?: UpdateUserProfileDto;
}
