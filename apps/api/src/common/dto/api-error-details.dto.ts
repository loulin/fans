import { ApiPropertyOptional } from '@nestjs/swagger';

export class ApiErrorDetails {
  @ApiPropertyOptional({ description: '字段错误列表/附加信息' })
  errors?: any;

  @ApiPropertyOptional({ description: '出错的字段名称' })
  field?: string | null;
}
