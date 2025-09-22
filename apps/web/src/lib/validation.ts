import { z } from 'zod';

/**
 * Login form validation schema
 * Based on technical design requirements:
 * - Email: required, valid format, lowercase, trimmed
 * - Password: 8-128 characters
 */
export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, '邮箱不能为空')
    .refine((val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), {
      message: '请输入有效的邮箱地址',
    })
    .transform((val) => val.toLowerCase()),
  password: z.string().min(8, '密码至少需要8个字符').max(128, '密码不能超过128个字符'),
});

/**
 * Registration form validation schema
 */
export const registerSchema = z
  .object({
    email: z
      .string()
      .trim()
      .min(1, '邮箱不能为空')
      .refine((val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), {
        message: '请输入有效的邮箱地址',
      })
      .transform((val) => val.toLowerCase()),
    password: z
      .string()
      .min(8, '密码至少需要8个字符')
      .max(128, '密码不能超过128个字符')
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
        '密码必须包含至少一个小写字母、一个大写字母和一个数字',
      ),
    confirmPassword: z.string().min(1, '请确认密码'),
    displayName: z.string().min(1, '显示名称不能为空').max(50, '显示名称不能超过50个字符').trim(),
    role: z.enum(['fan', 'creator']),
    agreeToTerms: z.boolean().refine((val) => val, { message: '请阅读并同意相关协议' }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: '密码不匹配',
    path: ['confirmPassword'],
  });

/**
 * Password reset request schema
 */
export const passwordResetRequestSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, '邮箱不能为空')
    .refine((val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), {
      message: '请输入有效的邮箱地址',
    })
    .transform((val) => val.toLowerCase()),
});

/**
 * Password reset schema
 */
export const passwordResetSchema = z
  .object({
    token: z.string().min(1, '重置令牌不能为空'),
    password: z
      .string()
      .min(8, '密码至少需要8个字符')
      .max(128, '密码不能超过128个字符')
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
        '密码必须包含至少一个小写字母、一个大写字母和一个数字',
      ),
    confirmPassword: z.string().min(1, '请确认密码'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: '密码不匹配',
    path: ['confirmPassword'],
  });

/**
 * User profile update schema
 */
export const profileUpdateSchema = z.object({
  displayName: z.string().min(1, '显示名称不能为空').max(50, '显示名称不能超过50个字符').trim(),
  bio: z.string().max(500, '个人简介不能超过500个字符').optional(),
  avatar: z
    .string()
    .refine((val) => val === '' || /^https?:\/\/.+\..+/.test(val), {
      message: '请输入有效的头像URL',
    })
    .optional()
    .or(z.literal('')),
});

// Type exports for form data
export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
export type PasswordResetRequestFormData = z.infer<typeof passwordResetRequestSchema>;
export type PasswordResetFormData = z.infer<typeof passwordResetSchema>;
export type ProfileUpdateFormData = z.infer<typeof profileUpdateSchema>;
