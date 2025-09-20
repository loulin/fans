import type { ApiError } from '@fans/api-client';

interface ErrorCardProps {
  error: ApiError;
  onRetry?: () => void;
  className?: string;
}

export function ErrorCard({ error, onRetry, className = '' }: ErrorCardProps) {
  const getErrorMessage = (apiError: ApiError) => {
    switch (apiError.code) {
      case 'UNAUTHORIZED':
        return '您的登录状态已过期，请重新登录';
      case 'NETWORK_ERROR':
        return '网络连接失败，请检查网络后重试';
      case 'INVALID_RESPONSE':
        return '服务器响应异常，请稍后重试';
      default:
        return apiError.message || '发生了未知错误';
    }
  };

  const shouldShowRetry = error.code !== 'UNAUTHORIZED';

  return (
    <div className={`bg-red-50 border border-red-200 rounded-lg p-6 ${className}`}>
      <div className='flex items-start'>
        <div className='flex-shrink-0'>
          <svg
            className='w-5 h-5 text-red-400'
            fill='currentColor'
            viewBox='0 0 20 20'
            xmlns='http://www.w3.org/2000/svg'
          >
            <path
              fillRule='evenodd'
              d='M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z'
              clipRule='evenodd'
            />
          </svg>
        </div>
        <div className='ml-3 flex-1'>
          <h3 className='text-sm font-medium text-red-800'>
            {error.code === 'UNAUTHORIZED' ? '认证失败' : '加载失败'}
          </h3>
          <p className='mt-1 text-sm text-red-700'>{getErrorMessage(error)}</p>
          {error.details && (
            <details className='mt-2'>
              <summary className='text-xs text-red-600 cursor-pointer hover:text-red-800'>
                查看详细信息
              </summary>
              <pre className='mt-1 text-xs text-red-600 whitespace-pre-wrap'>
                {JSON.stringify(error.details, null, 2)}
              </pre>
            </details>
          )}
          {shouldShowRetry && onRetry && (
            <div className='mt-3'>
              <button
                type='button'
                onClick={() => {
                  onRetry();
                }}
                className='bg-red-100 text-red-800 px-3 py-1 rounded text-sm hover:bg-red-200 transition-colors'
              >
                重试
              </button>
            </div>
          )}
          {error.code === 'UNAUTHORIZED' && (
            <div className='mt-3'>
              <a
                href='/login'
                className='bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700 transition-colors'
              >
                重新登录
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
