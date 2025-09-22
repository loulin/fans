// Jest globals are available in test environment
import { loginSchema, registerSchema } from '../validation';

describe('validation schemas', () => {
  describe('loginSchema', () => {
    it('accepts valid email and password', () => {
      const validData = {
        email: 'user@example.com',
        password: 'Password123!',
      };

      const result = loginSchema.safeParse(validData);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.email).toBe('user@example.com');
        expect(result.data.password).toBe('Password123!');
      }
    });

    it('transforms email to lowercase and trims whitespace', () => {
      const data = {
        email: '  USER@EXAMPLE.COM  ',
        password: 'Password123!',
      };

      const result = loginSchema.safeParse(data);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.email).toBe('user@example.com');
      }
    });

    it('rejects invalid email format', () => {
      const invalidData = {
        email: 'invalid-email',
        password: 'Password123!',
      };

      const result = loginSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('请输入有效的邮箱地址');
      }
    });

    it('rejects empty email', () => {
      const invalidData = {
        email: '',
        password: 'Password123!',
      };

      const result = loginSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('邮箱不能为空');
      }
    });

    it('rejects password shorter than 8 characters', () => {
      const invalidData = {
        email: 'user@example.com',
        password: '1234567',
      };

      const result = loginSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('密码至少需要8个字符');
      }
    });

    it('rejects password longer than 128 characters', () => {
      const invalidData = {
        email: 'user@example.com',
        password: 'a'.repeat(129),
      };

      const result = loginSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('密码不能超过128个字符');
      }
    });
  });

  describe('registerSchema', () => {
    it('accepts valid registration data', () => {
      const validData = {
        email: 'user@example.com',
        password: 'Password123!',
        confirmPassword: 'Password123!',
        displayName: 'Test User',
        role: 'fan',
        agreeToTerms: true,
      };

      const result = registerSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('rejects password without uppercase letter', () => {
      const invalidData = {
        email: 'user@example.com',
        password: 'password123!',
        confirmPassword: 'password123!',
        displayName: 'Test User',
        role: 'fan',
        agreeToTerms: true,
      };

      const result = registerSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain(
          '密码必须包含至少一个小写字母、一个大写字母和一个数字',
        );
      }
    });

    it('rejects password without lowercase letter', () => {
      const invalidData = {
        email: 'user@example.com',
        password: 'PASSWORD123!',
        confirmPassword: 'PASSWORD123!',
        displayName: 'Test User',
        role: 'fan',
        agreeToTerms: true,
      };

      const result = registerSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain(
          '密码必须包含至少一个小写字母、一个大写字母和一个数字',
        );
      }
    });

    it('rejects password without digit', () => {
      const invalidData = {
        email: 'user@example.com',
        password: 'PasswordABC!',
        confirmPassword: 'PasswordABC!',
        displayName: 'Test User',
        role: 'fan',
        agreeToTerms: true,
      };

      const result = registerSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain(
          '密码必须包含至少一个小写字母、一个大写字母和一个数字',
        );
      }
    });

    it('rejects mismatched passwords', () => {
      const invalidData = {
        email: 'user@example.com',
        password: 'Password123!',
        confirmPassword: 'Different123!',
        displayName: 'Test User',
        role: 'fan',
        agreeToTerms: true,
      };

      const result = registerSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        const confirmPasswordError = result.error.issues.find((issue) =>
          issue.path.includes('confirmPassword'),
        );
        expect(confirmPasswordError?.message).toContain('密码不匹配');
      }
    });

    it('trims and validates display name', () => {
      const data = {
        email: 'user@example.com',
        password: 'Password123!',
        confirmPassword: 'Password123!',
        displayName: '  Test User  ',
        role: 'fan',
        agreeToTerms: true,
      };

      const result = registerSchema.safeParse(data);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.displayName).toBe('Test User');
      }
    });

    it('rejects empty display name', () => {
      const invalidData = {
        email: 'user@example.com',
        password: 'Password123!',
        confirmPassword: 'Password123!',
        displayName: '',
        role: 'fan',
        agreeToTerms: true,
      };

      const result = registerSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('显示名称不能为空');
      }
    });

    it('rejects display name longer than 50 characters', () => {
      const invalidData = {
        email: 'user@example.com',
        password: 'Password123!',
        confirmPassword: 'Password123!',
        displayName: 'a'.repeat(51),
        role: 'fan',
        agreeToTerms: true,
      };

      const result = registerSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('显示名称不能超过50个字符');
      }
    });
  });
});
