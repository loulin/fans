import { ApiProperty } from '@nestjs/swagger';
import {
  IsIn, IsString, MaxLength, MinLength,
} from 'class-validator';

export class LinkIdentityDto {
  @ApiProperty({ enum: ['password', 'phone', 'email', 'wechat'] })
  @IsIn(['password', 'phone', 'email', 'wechat'])
  provider!: 'password' | 'phone' | 'email' | 'wechat';

  @ApiProperty({ description: '标识符：邮箱/手机号(归一化)/微信openId/unionId 或 code' })
  @IsString()
  @MaxLength(255)
  identifier!: string;

  @ApiProperty({ description: '凭证：密码/验证码/临时票据等' })
  @IsString()
  @MinLength(6)
  @MaxLength(128)
  credential!: string;
}
