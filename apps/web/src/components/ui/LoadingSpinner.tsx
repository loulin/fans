export function LoadingSpinner({
  size = 'md',
  className = '',
}: {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
  };

  return (
    <div
      className={`animate-spin rounded-full border-2 border-gray-300 border-t-blue-600 ${sizeClasses[size]} ${className}`}
    >
      <span className='sr-only'>加载中...</span>
    </div>
  );
}

export function LoadingCard({ message = '加载中...' }: { message?: string }) {
  return (
    <div className='flex flex-col items-center justify-center p-8 bg-white rounded-lg shadow-sm border border-gray-200'>
      <LoadingSpinner size='lg' className='mb-4' />
      <p className='text-gray-600 text-sm'>{message}</p>
    </div>
  );
}
