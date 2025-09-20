import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ApiErrorDetails } from './api-error-details.dto';

export class ApiError {
  @ApiProperty({ description: '业务错误码' })
  code!: string;

  @ApiProperty({ description: '错误信息' })
  message!: string;

  @ApiPropertyOptional({ description: '详细信息' })
  details?: ApiErrorDetails;
}
