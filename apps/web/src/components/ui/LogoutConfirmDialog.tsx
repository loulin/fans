'use client';

import { useState } from 'react';

import { LoadingSpinner } from './LoadingSpinner';

interface LogoutConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  loading?: boolean;
}

export function LogoutConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  loading = false,
}: LogoutConfirmDialogProps): JSX.Element | null {
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleConfirm = async (): Promise<void> => {
    setIsLoggingOut(true);
    try {
      await onConfirm();
    } finally {
      setIsLoggingOut(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50'>
      <div className='bg-white rounded-lg max-w-md w-full p-6'>
        <div className='flex items-center mb-4'>
          <svg
            className='w-6 h-6 text-yellow-600 mr-3'
            fill='none'
            stroke='currentColor'
            viewBox='0 0 24 24'
            xmlns='http://www.w3.org/2000/svg'
          >
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeWidth={2}
              d='M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z'
            />
          </svg>
          <h3 className='text-lg font-medium text-gray-900'>确认登出</h3>
        </div>

        <p className='text-gray-600 mb-6'>
          您确定要登出吗？登出后需要重新输入凭据才能访问您的账户。
        </p>

        <div className='flex justify-end space-x-3'>
          <button
            onClick={() => {
              onClose();
            }}
            disabled={isLoggingOut || loading}
            className='px-4 py-2 text-gray-700 bg-gray-200 rounded hover:bg-gray-300 transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
          >
            取消
          </button>
          <button
            onClick={() => {
              void handleConfirm();
            }}
            disabled={isLoggingOut || loading}
            className='px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center'
          >
            {(isLoggingOut || loading) && <LoadingSpinner size='sm' className='mr-2' />}
            {isLoggingOut || loading ? '登出中...' : '确认登出'}
          </button>
        </div>
      </div>
    </div>
  );
}
