/**
 * Example registration form component showing how to use the validation schemas
 * This is an example file - not actively used in the application
 */

'use client';

import { zodResolver } from '@hookform/resolvers/zod';
/* eslint-disable jsx-a11y/label-has-associated-control */

import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { extractApiError } from '../../lib/error-mapping';
import { registerSchema, type RegisterFormData } from '../../lib/validation';

export default function RegistrationFormExample() {
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
    setError: setFieldError,
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    mode: 'onChange', // Real-time validation
  });

  async function onSubmit(data: RegisterFormData) {
    setLoading(true);
    setApiError(null);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: data.email,
          password: data.password,
          displayName: data.displayName,
        }),
      });

      if (!res.ok) {
        const errorInfo = await extractApiError(res);

        // Handle field-specific validation errors
        if (errorInfo.code === 'VALIDATION_FAILED') {
          // Set field-specific errors based on API response
          if (errorInfo.message.includes('email')) {
            setFieldError('email', { message: errorInfo.userMessage });
          } else if (errorInfo.message.includes('password')) {
            setFieldError('password', { message: errorInfo.userMessage });
          } else {
            setApiError(errorInfo.userMessage);
          }
        } else if (errorInfo.code === 'IDENTITY_CONFLICT') {
          setFieldError('email', { message: errorInfo.userMessage });
        } else {
          setApiError(errorInfo.userMessage);
        }
      }

      // Handle successful registration
    } catch (err: any) {
      const errorInfo = await extractApiError(err);
      setApiError(errorInfo.userMessage);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ maxWidth: 420, margin: '64px auto', fontFamily: 'sans-serif' }}>
      <h1>注册</h1>
      <p style={{ color: '#666' }}>创建您的账户</p>

      <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'grid', gap: 16, marginTop: 24 }}>
        {/* Display Name Field */}
        <div>
          <label
            htmlFor='displayName'
            id='displayName-label'
            style={{ display: 'block', marginBottom: 4, fontWeight: 500 }}
          >
            显示名称
          </label>
          <input
            {...register('displayName')}
            type='text'
            placeholder='请输入显示名称'
            style={{
              width: '100%',
              padding: 12,
              border: `1px solid ${errors.displayName ? '#ef4444' : '#d1d5db'}`,
              borderRadius: 6,
              fontSize: 16,
              outline: 'none',
            }}
            id='displayName'
            aria-labelledby='displayName-label'
          />
          {errors.displayName && (
            <p style={{ color: '#ef4444', fontSize: 14, margin: '4px 0 0 0' }}>
              {errors.displayName.message}
            </p>
          )}
        </div>

        {/* Email Field */}
        <div>
          <label
            htmlFor='email'
            id='email-label'
            style={{ display: 'block', marginBottom: 4, fontWeight: 500 }}
          >
            邮箱
          </label>
          <input
            {...register('email')}
            type='email'
            placeholder='you@example.com'
            style={{
              width: '100%',
              padding: 12,
              border: `1px solid ${errors.email ? '#ef4444' : '#d1d5db'}`,
              borderRadius: 6,
              fontSize: 16,
              outline: 'none',
            }}
            id='email'
            aria-labelledby='email-label'
          />
          {errors.email && (
            <p style={{ color: '#ef4444', fontSize: 14, margin: '4px 0 0 0' }}>
              {errors.email.message}
            </p>
          )}
        </div>

        {/* Password Field */}
        <div>
          <label
            htmlFor='password'
            id='password-label'
            style={{ display: 'block', marginBottom: 4, fontWeight: 500 }}
          >
            密码
          </label>
          <input
            {...register('password')}
            type='password'
            placeholder='请输入密码'
            style={{
              width: '100%',
              padding: 12,
              border: `1px solid ${errors.password ? '#ef4444' : '#d1d5db'}`,
              borderRadius: 6,
              fontSize: 16,
              outline: 'none',
            }}
            id='password'
            aria-labelledby='password-label'
          />
          {errors.password && (
            <p style={{ color: '#ef4444', fontSize: 14, margin: '4px 0 0 0' }}>
              {errors.password.message}
            </p>
          )}
        </div>

        {/* Confirm Password Field */}
        <div>
          <label
            htmlFor='confirmPassword'
            id='confirmPassword-label'
            style={{ display: 'block', marginBottom: 4, fontWeight: 500 }}
          >
            确认密码
          </label>
          <input
            {...register('confirmPassword')}
            type='password'
            placeholder='请再次输入密码'
            style={{
              width: '100%',
              padding: 12,
              border: `1px solid ${errors.confirmPassword ? '#ef4444' : '#d1d5db'}`,
              borderRadius: 6,
              fontSize: 16,
              outline: 'none',
            }}
            id='confirmPassword'
            aria-labelledby='confirmPassword-label'
          />
          {errors.confirmPassword && (
            <p style={{ color: '#ef4444', fontSize: 14, margin: '4px 0 0 0' }}>
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        {/* API Error Display */}
        {apiError && (
          <div
            style={{
              color: '#ef4444',
              backgroundColor: '#fef2f2',
              padding: 12,
              borderRadius: 6,
              border: '1px solid #fecaca',
              fontSize: 14,
            }}
          >
            {apiError}
          </div>
        )}

        {/* Submit Button */}
        <button
          disabled={loading || !isValid}
          type='submit'
          style={{
            padding: '12px 16px',
            backgroundColor: loading || !isValid ? '#9ca3af' : '#10b981',
            color: 'white',
            border: 'none',
            borderRadius: 6,
            cursor: loading || !isValid ? 'not-allowed' : 'pointer',
            fontWeight: 500,
            fontSize: 16,
            marginTop: 8,
          }}
        >
          {loading ? '注册中…' : '注册'}
        </button>
      </form>
    </main>
  );
}
