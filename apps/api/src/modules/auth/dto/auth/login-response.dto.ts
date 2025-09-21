import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserInfoDto } from './user-info.dto';

export class LoginResponseDto {
  @ApiProperty({ description: '用户ID', example: 1 })
  userId!: number;

  @ApiProperty({
    description: 'JWT访问令牌',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  accessToken!: string;

  @ApiProperty({
    description: '刷新令牌',
    example: 'rt_AbCdEfGhIjKlMnOpQrStUvWxYz1234567890',
  })
  refreshToken!: string;

  @ApiPropertyOptional({ description: '用户信息', type: UserInfoDto })
  user?: UserInfoDto;
}
