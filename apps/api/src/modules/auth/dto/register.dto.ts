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

export class RegisterProfileDto {
  @ApiPropertyOptional({ description: '显示名称', maxLength: 50 })
  @IsString()
  @IsOptional()
  @MaxLength(50)
  displayName?: string;
}

export class RegisterDto {
  @ApiProperty({ enum: ['password', 'phone', 'email', 'wechat'] })
  @IsIn(['password', 'phone', 'email', 'wechat'])
  provider!: 'password' | 'phone' | 'email' | 'wechat';

  @ApiProperty({ description: '标识符：邮箱/手机号(归一化)/微信code 等' })
  @IsString()
  @MaxLength(255)
  identifier!: string;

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
