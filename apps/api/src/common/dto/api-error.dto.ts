import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ApiErrorDetails {
  @ApiPropertyOptional({ description: '字段错误列表/附加信息' })
  errors?: any;

  @ApiPropertyOptional({ description: '出错的字段名称' })
  field?: string | null;
}

export class ApiError {
  @ApiProperty({ description: '业务错误码' })
  code!: string;

  @ApiProperty({ description: '错误信息' })
  message!: string;

  @ApiPropertyOptional({ description: '详细信息' })
  details?: ApiErrorDetails;
}
