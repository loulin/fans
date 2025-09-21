import React from 'react';
import type { FieldError } from 'react-hook-form';

interface FormFieldProps {
  controlId: string;
  label: string;
  error?: FieldError;
  children: React.ReactNode;
  required?: boolean;
}

/**
 * Reusable form field component with consistent styling and error handling
 */
export default function FormField({
  controlId,
  label,
  error,
  children,
  required = false,
}: FormFieldProps) {
  return (
    <div className='form-field'>
      <label htmlFor={controlId} style={{ display: 'block', marginBottom: 4, fontWeight: 500 }}>
        {label}
        {required && <span style={{ color: '#ef4444', marginLeft: 2 }}>*</span>}
      </label>

      <div
        style={{
          border: `1px solid ${error ? '#ef4444' : '#d1d5db'}`,
          borderRadius: 4,
          overflow: 'hidden',
        }}
      >
        {children}
      </div>

      {error && (
        <p style={{ color: '#ef4444', fontSize: 14, margin: '4px 0 0 0' }}>{error.message}</p>
      )}
    </div>
  );
}

interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
}

/**
 * Styled input component for use within FormField
 */
export function FormInput({ error = false, style, ...props }: FormInputProps) {
  return (
    <input
      {...props}
      style={{
        width: '100%',
        padding: 8,
        border: error ? '1px solid #ef4444' : 'none',
        outline: 'none',
        fontSize: 16,
        boxShadow: error ? '0 0 0 1px rgba(239,68,68,0.25)' : 'none',
        ...style,
      }}
    />
  );
}

interface FormButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger';
  loading?: boolean;
}

/**
 * Styled button component for forms
 */
export function FormButton({
  variant = 'primary',
  loading = false,
  children,
  disabled,
  ...props
}: FormButtonProps) {
  const baseStyles = {
    padding: '12px 16px',
    border: 'none',
    borderRadius: 4,
    fontWeight: 500,
    fontSize: 16,
    cursor: disabled || loading ? 'not-allowed' : 'pointer',
    transition: 'background-color 0.2s ease',
  };

  const variantStyles = {
    primary: {
      backgroundColor: disabled || loading ? '#9ca3af' : '#3b82f6',
      color: 'white',
    },
    secondary: {
      backgroundColor: disabled || loading ? '#f3f4f6' : '#f9fafb',
      color: disabled || loading ? '#9ca3af' : '#374151',
      border: '1px solid #d1d5db',
    },
    danger: {
      backgroundColor: disabled || loading ? '#9ca3af' : '#ef4444',
      color: 'white',
    },
  };

  return (
    <button
      type='button'
      {...props}
      disabled={disabled || loading}
      style={{
        ...baseStyles,
        ...variantStyles[variant],
        ...props.style,
      }}
    >
      {loading ? '处理中...' : children}
    </button>
  );
}

interface FormErrorProps {
  message: string;
}

/**
 * Error message component for API errors
 */
export function FormError({ message }: FormErrorProps) {
  return (
    <div
      style={{
        color: '#ef4444',
        backgroundColor: '#fef2f2',
        padding: 12,
        borderRadius: 4,
        border: '1px solid #fecaca',
        fontSize: 14,
      }}
    >
      {message}
    </div>
  );
}
