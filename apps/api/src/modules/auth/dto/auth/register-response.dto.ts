import { ApiProperty } from '@nestjs/swagger';

export class RegisterResponseDto {
  @ApiProperty({ description: '用户ID', example: 1 })
  userId!: number;
}
