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
