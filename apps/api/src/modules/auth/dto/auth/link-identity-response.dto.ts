import { ApiProperty } from '@nestjs/swagger';

export class LinkIdentityResponseDto {
  @ApiProperty({ description: '操作是否成功', example: true })
  success!: boolean;
}
