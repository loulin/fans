import { ApiProperty } from '@nestjs/swagger';
import {
  IsIn, IsString, MaxLength, MinLength,
} from 'class-validator';

export class LoginDto {
  @ApiProperty({ enum: ['password', 'phone', 'email', 'wechat'] })
  @IsIn(['password', 'phone', 'email', 'wechat'])
  provider!: 'password' | 'phone' | 'email' | 'wechat';

  @ApiProperty({ description: '标识符：邮箱/手机号(归一化)/微信code 等' })
  @IsString()
  @MaxLength(255)
  identifier!: string;

  @ApiProperty({ description: '密码或验证码/临时票据' })
  @IsString()
  @MinLength(6)
  @MaxLength(128)
  credential!: string;
}
