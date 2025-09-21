import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayMinSize,
  IsArray,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  MinLength,
} from 'class-validator';

export class RoleUpgradeRequestDto {
  @ApiProperty({ description: '创作者昵称', minLength: 2, maxLength: 50 })
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  displayName!: string;

  @ApiProperty({ description: '创作领域', example: '插画/设计' })
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  domain!: string;

  @ApiProperty({ description: '作品链接列表', type: [String] })
  @IsArray()
  @ArrayMinSize(1)
  @IsUrl({}, { each: true })
  portfolioLinks!: string[];

  @ApiPropertyOptional({ description: '自我介绍', maxLength: 500 })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  bio?: string;
}
