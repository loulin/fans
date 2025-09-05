/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // 启用 App Router
    appDir: true,
    // 服务端组件
    serverComponentsExternalPackages: [],
  },
  // 图片优化
  images: {
    domains: ['localhost', 'api.fans-platform.com'],
    formats: ['image/webp', 'image/avif'],
  },
  // 编译优化
  compiler: {
    // 移除生产环境的 console.log
    removeConsole: process.env.NODE_ENV === 'production',
  },
  // 环境变量
  env: {
    CUSTOM_KEY: process.env.CUSTOM_KEY,
  },
  // 重写规则
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${process.env.API_BASE_URL || 'http://localhost:3001'}/api/:path*`,
      },
    ];
  },
  // 输出配置
  output: 'standalone',
  // TypeScript 严格模式
  typescript: {
    ignoreBuildErrors: false,
  },
  // ESLint 配置
  eslint: {
    ignoreDuringBuilds: false,
  },
};

module.exports = nextConfig;
