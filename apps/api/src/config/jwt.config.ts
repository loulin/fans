import { registerAs } from '@nestjs/config';

export default registerAs('jwt', () => ({
  secret: process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production',

  // Access Token 配置
  accessToken: {
    secret: process.env.JWT_ACCESS_TOKEN_SECRET || process.env.JWT_SECRET || 'access-token-secret',
    expiresIn: process.env.JWT_ACCESS_TOKEN_EXPIRES_IN || '15m',
  },

  // Refresh Token 配置
  refreshToken: {
    secret:
      process.env.JWT_REFRESH_TOKEN_SECRET || process.env.JWT_SECRET || 'refresh-token-secret',
    expiresIn: process.env.JWT_REFRESH_TOKEN_EXPIRES_IN || '7d',
  },

  // 邮箱验证 Token 配置
  emailVerification: {
    secret:
      process.env.JWT_EMAIL_VERIFICATION_SECRET ||
      process.env.JWT_SECRET ||
      'email-verification-secret',
    expiresIn: process.env.JWT_EMAIL_VERIFICATION_EXPIRES_IN || '24h',
  },

  // 密码重置 Token 配置
  passwordReset: {
    secret:
      process.env.JWT_PASSWORD_RESET_SECRET || process.env.JWT_SECRET || 'password-reset-secret',
    expiresIn: process.env.JWT_PASSWORD_RESET_EXPIRES_IN || '1h',
  },

  // 通用配置
  issuer: process.env.JWT_ISSUER || 'fans-platform',
  audience: process.env.JWT_AUDIENCE || 'fans-platform-users',

  // 签名算法
  algorithm: (process.env.JWT_ALGORITHM as any) || 'HS256',

  // 其他选项
  options: {
    // 时钟容差（秒）
    clockTolerance: parseInt(process.env.JWT_CLOCK_TOLERANCE, 10) || 10,
    // 忽略过期时间（仅用于开发环境）
    ignoreExpiration:
      process.env.NODE_ENV === 'development' && process.env.JWT_IGNORE_EXPIRATION === 'true',
    // 忽略未激活（未生效）的token
    ignoreNotBefore: process.env.JWT_IGNORE_NOT_BEFORE === 'true',
  },
}));
