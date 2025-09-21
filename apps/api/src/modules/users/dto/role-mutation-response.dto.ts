import { ApiPropertyOptional } from '@nestjs/swagger';
import { CurrentUserResponseDto } from './current-user-response.dto';

export class RoleMutationResponseDto extends CurrentUserResponseDto {
  @ApiPropertyOptional({ description: '是否为重复赋权（未更新角色）' })
  duplicate?: boolean;

  @ApiPropertyOptional({ description: '是否旋转了会话（refresh token 已失效）' })
  sessionRotated?: boolean;
}
