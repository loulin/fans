import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UserProfileDto {
  @ApiPropertyOptional({ description: '显示名称', example: 'John Doe' })
  displayName?: string;

  @ApiPropertyOptional({ description: '头像URL', example: 'https://example.com/avatar.jpg' })
  avatarUrl?: string;

  @ApiPropertyOptional({ description: '个人简介', example: '热爱创作的设计师' })
  bio?: string;

  @ApiPropertyOptional({
    description: '感兴趣的分类',
    type: [String],
    example: ['设计', '摄影', '科技'],
  })
  categories?: string[];

  @ApiPropertyOptional({
    description: '社交链接',
    example: { twitter: 'https://twitter.com/johndoe', instagram: 'https://instagram.com/johndoe' },
  })
  socialLinks?: Record<string, string>;

  @ApiPropertyOptional({
    description: '位置信息',
    example: { country: '中国', city: '北京' },
  })
  location?: { country?: string; city?: string };
}