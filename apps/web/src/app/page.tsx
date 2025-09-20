import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '首页',
  description: '欢迎来到粉丝创作者平台，发现优质创作内容，支持您喜爱的创作者',
};

export default function HomePage() {
  return (
    <main className='min-h-screen bg-gradient-to-b from-gray-50 to-white'>
      <div className='container mx-auto px-4 py-16'>
        {/* Hero Section */}
        <section className='text-center mb-16'>
          <h1 className='text-4xl md:text-6xl font-bold text-gray-900 mb-6'>粉丝创作者平台</h1>
          <p className='text-xl md:text-2xl text-gray-600 mb-8 max-w-3xl mx-auto'>
            连接创作者与粉丝的桥梁，支持创意项目，共创美好未来
          </p>
          <div className='flex flex-col sm:flex-row gap-4 justify-center'>
            <button type='button' className='btn-primary btn-lg'>
              探索项目
            </button>
            <button type='button' className='btn-secondary btn-lg'>
              成为创作者
            </button>
          </div>
        </section>

        {/* Features Section */}
        <section className='grid md:grid-cols-3 gap-8 mb-16'>
          <div className='card p-6 text-center'>
            <div className='w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4'>
              <svg
                className='w-8 h-8 text-primary-600'
                fill='none'
                stroke='currentColor'
                viewBox='0 0 24 24'
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth='2'
                  d='M13 10V3L4 14h7v7l9-11h-7z'
                />
              </svg>
            </div>
            <h3 className='text-xl font-semibold text-gray-900 mb-3'>快速启动</h3>
            <p className='text-gray-600'>简单几步即可发布您的创意项目，获得粉丝支持</p>
          </div>

          <div className='card p-6 text-center'>
            <div className='w-16 h-16 bg-success-100 rounded-full flex items-center justify-center mx-auto mb-4'>
              <svg
                className='w-8 h-8 text-success-600'
                fill='none'
                stroke='currentColor'
                viewBox='0 0 24 24'
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth='2'
                  d='M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1'
                />
              </svg>
            </div>
            <h3 className='text-xl font-semibold text-gray-900 mb-3'>安全支付</h3>
            <p className='text-gray-600'>多种支付方式，资金安全保障，透明的资金流向</p>
          </div>

          <div className='card p-6 text-center'>
            <div className='w-16 h-16 bg-warning-100 rounded-full flex items-center justify-center mx-auto mb-4'>
              <svg
                className='w-8 h-8 text-warning-600'
                fill='none'
                stroke='currentColor'
                viewBox='0 0 24 24'
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth='2'
                  d='M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z'
                />
              </svg>
            </div>
            <h3 className='text-xl font-semibold text-gray-900 mb-3'>社区支持</h3>
            <p className='text-gray-600'>活跃的创作者社区，互相学习，共同成长</p>
          </div>
        </section>

        {/* Stats Section */}
        <section className='bg-white rounded-2xl shadow-soft p-8 text-center'>
          <div className='grid md:grid-cols-4 gap-8'>
            <div>
              <div className='text-3xl font-bold text-primary-600 mb-2'>1000+</div>
              <div className='text-gray-600'>活跃创作者</div>
            </div>
            <div>
              <div className='text-3xl font-bold text-success-600 mb-2'>50万+</div>
              <div className='text-gray-600'>支持用户</div>
            </div>
            <div>
              <div className='text-3xl font-bold text-warning-600 mb-2'>2000万</div>
              <div className='text-gray-600'>总支持金额</div>
            </div>
            <div>
              <div className='text-3xl font-bold text-error-600 mb-2'>95%</div>
              <div className='text-gray-600'>项目成功率</div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
