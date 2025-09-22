import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import type { ReactNode } from 'react';

import { Layout } from '@/components/layout';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: {
    template: '%s | 粉丝创作者平台',
    default: '粉丝创作者平台 - 创作与支持的连接桥梁',
  },
  description: '粉丝创作者服务平台 - 集成预售商品管理、活动票务、供应商网络的综合性服务平台',
  keywords: ['创作者', '粉丝', '预售', '众筹', '票务', '创作支持'],
  authors: [{ name: '粉丝创作者平台团队' }],
  creator: '粉丝创作者平台团队',
  publisher: '粉丝创作者平台',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL('https://fans-platform.com'),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'zh_CN',
    url: 'https://fans-platform.com',
    title: '粉丝创作者平台',
    description: '创作与支持的连接桥梁',
    siteName: '粉丝创作者平台',
  },
  twitter: {
    card: 'summary_large_image',
    title: '粉丝创作者平台',
    description: '创作与支持的连接桥梁',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang='zh-CN' className={inter.variable}>
      <body className={`${inter.className} antialiased`}>
        <Layout>{children}</Layout>
      </body>
    </html>
  );
}
