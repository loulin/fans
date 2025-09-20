import { type ClassValue, clsx } from 'clsx';

/**
 * 合并和去重 Tailwind CSS 类名
 */
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}

/**
 * 格式化错误消息
 */
export function formatErrorMessage(error: unknown): string {
  if (typeof error === 'string') {
    return error;
  }

  if (error instanceof Error) {
    return error.message;
  }

  if (error && typeof error === 'object' && 'message' in error) {
    return String(error.message);
  }

  return '发生未知错误';
}

/**
 * 延迟函数，用于测试或演示
 */
export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve();
    }, ms);
  });
}

/**
 * 验证邮箱格式
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * 验证密码强度
 */
export function validatePassword(password: string): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (password.length < 8) {
    errors.push('密码至少需要8个字符');
  }

  if (!/[A-Z]/.test(password)) {
    errors.push('密码需要包含至少一个大写字母');
  }

  if (!/[a-z]/.test(password)) {
    errors.push('密码需要包含至少一个小写字母');
  }

  if (!/[0-9]/.test(password)) {
    errors.push('密码需要包含至少一个数字');
  }

  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    errors.push('密码需要包含至少一个特殊字符');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}
