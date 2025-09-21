import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RegisterResponseDto {
  @ApiProperty({ description: '用户ID', example: 1 })
  userId!: number;

  @ApiPropertyOptional({ description: '初始角色列表', type: [String] })
  roles?: string[];
}
