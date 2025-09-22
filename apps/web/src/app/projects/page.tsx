'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { useRouter } from 'next/navigation';

import {
  Card, CardContent, CardDescription, CardHeader, CardTitle,
} from '@/components/ui/Card';
import { DataList } from '@/components/ui/DataList';
import { ErrorCard } from '@/components/ui/ErrorCard';
import { LoadingCard } from '@/components/ui/LoadingSpinner';
import { mockProjectSummaries } from '@/data/mock-projects';
import { useUser } from '@/lib/hooks/useUser';

export default function ProjectsPage() {
  const {
    user, hasRole, loading, error,
  } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      const allowed = hasRole('creator') || hasRole('admin');
      if (!allowed) {
        router.replace('/403');
      }
    }
  }, [loading, user, hasRole, router]);

  if (error?.code === 'UNAUTHORIZED') {
    return (
      <div className='min-h-screen bg-gray-50'>
        <div className='mx-auto max-w-2xl px-4 pt-16'>
          <ErrorCard error={error} />
        </div>
      </div>
    );
  }

  const hasAccess = hasRole('creator') || hasRole('admin');

  let content: ReactNode;
  if (loading || !user) {
    content = <LoadingCard message='正在加载项目工作台...' />;
  } else if (hasAccess) {
    content = (
      <div className='space-y-6'>
        <Card size='md'>
          <CardHeader className='space-y-2'>
            <CardTitle>项目控制中心</CardTitle>
            <CardDescription>创建、管理和分析你的创意项目，一体化连接粉丝支持。</CardDescription>
          </CardHeader>
          <CardContent className='grid gap-4 md:grid-cols-2 text-sm text-secondary-600'>
            <Link
              href='/projects/new'
              className='rounded-lg border border-slate-200 p-5 transition hover:border-primary-200 hover:bg-primary-50'
            >
              <h3 className='text-lg font-semibold text-secondary-900'>发布新项目</h3>
              <p className='mt-2'>选择模板、配置目标和回报，快速上线新品。</p>
            </Link>

            <Link
              href='/analytics'
              className='rounded-lg border border-slate-200 p-5 transition hover:border-primary-200 hover:bg-primary-50'
            >
              <h3 className='text-lg font-semibold text-secondary-900'>查看项目数据</h3>
              <p className='mt-2'>掌握曝光、转化与支持趋势，及时调整策略。</p>
            </Link>

            <div className='rounded-lg border border-dashed border-slate-300 p-5 text-secondary-500 md:col-span-2'>
              结合 DataList 组件即可接入后台接口，完成项目列表渲染与管理操作。
            </div>
          </CardContent>
        </Card>

        <Card size='lg'>
          <CardHeader className='space-y-2'>
            <CardTitle>项目概览</CardTitle>
            <CardDescription>演示用静态数据，后续可替换为接口返回值。</CardDescription>
          </CardHeader>
          <CardContent>
            <DataList
              items={mockProjectSummaries}
              pageSize={5}
              persona='creator'
              onAction={() => {
                // TODO: 接入实际路由或操作
              }}
            />
          </CardContent>
        </Card>
      </div>
    );
  } else {
    content = <LoadingCard message='正在检测权限...' />;
  }

  return <div className='space-y-6'>{content}</div>;
}
