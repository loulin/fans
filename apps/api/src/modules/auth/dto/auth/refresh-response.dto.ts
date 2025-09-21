import { ApiProperty } from '@nestjs/swagger';

export class RefreshResponseDto {
  @ApiProperty({
    description: 'JWT访问令牌',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  accessToken!: string;

  @ApiProperty({
    description: '新的刷新令牌',
    example: 'rt_NewAbCdEfGhIjKlMnOpQrStUvWxYz1234567890',
  })
  refreshToken!: string;
}
