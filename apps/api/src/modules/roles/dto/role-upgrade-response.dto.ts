import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { CreatorApplicationStatus } from '../../users/entities/creator-application.entity';

export class RoleUpgradeResponseDto {
  @ApiProperty({ description: '申请ID' })
  id!: number;

  @ApiProperty({
    description: '申请状态',
    enum: ['submitted', 'in_review', 'approved', 'rejected'],
  })
  status!: CreatorApplicationStatus;

  @ApiProperty({ description: '申请表单' })
  form!: Record<string, unknown>;

  @ApiPropertyOptional({ description: '提交时间 ISO 字符串' })
  submittedAt?: string;

  @ApiPropertyOptional({ description: '最近更新时间 ISO 字符串' })
  updatedAt?: string;

  @ApiPropertyOptional({ description: '审批决策时间 ISO 字符串' })
  decisionAt?: string;

  @ApiPropertyOptional({ description: '审批备注' })
  reviewNotes?: string;

  @ApiPropertyOptional({ type: [String], description: '审批后用户最新角色列表' })
  roles?: string[];

  @ApiPropertyOptional({ description: '是否触发了会话刷新' })
  sessionRotated?: boolean;
}
