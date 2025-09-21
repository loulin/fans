import Link from 'next/link';

export default function ForbiddenPage() {
  return (
    <main className='flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-gray-50 to-white px-4 text-center'>
      <div className='max-w-md rounded-2xl bg-white p-10 shadow-soft'>
        <div className='mb-4 text-5xl'>🚫</div>
        <h1 className='text-2xl font-bold text-gray-900'>权限不足</h1>
        <p className='mt-3 text-sm text-gray-600'>
          当前账号尚未具备访问该内容的权限。如需访问，请联系管理员或切换到对应身份。
        </p>
        <div className='mt-6 flex justify-center gap-3'>
          <Link
            href='/dashboard'
            className='rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-primary-700'
          >
            返回仪表板
          </Link>
          <Link
            href='/support'
            className='rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100'
          >
            联系客服
          </Link>
        </div>
      </div>
    </main>
  );
}
