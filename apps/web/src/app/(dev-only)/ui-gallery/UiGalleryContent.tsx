'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';

import {
  Card, CardContent, CardDescription, CardHeader, CardTitle,
} from '@/components/ui/Card';
import { DataList, type DataListSortKey, type DataListViewMode } from '@/components/ui/DataList';
import { PageHeader } from '@/components/ui/PageHeader';
import { mockProjectSummaries } from '@/data/mock-projects';

const PAGE_SIZE = 5;

export default function UiGalleryContent() {
  const [viewMode, setViewMode] = useState<DataListViewMode>('table');
  const [sortKey, setSortKey] = useState<DataListSortKey>('status');
  const [page, setPage] = useState(1);

  const galleryItems = useMemo(() => mockProjectSummaries, []);

  return (
    <div className='flex flex-col gap-8 pb-16'>
      <PageHeader
        title='UI 组件展示'
        description='预览本故事交付的移动端优先基础组件，快速验证样式、状态与 API 行为。'
        backHref='/'
        backLabel='返回首页'
        actions={(
          <Link
            href='https://nextjs.org/docs'
            target='_blank'
            className='inline-flex items-center rounded-full border border-slate-200 px-4 py-2 text-sm text-secondary-500 transition hover:text-secondary-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500'
          >
            Next.js 文档
          </Link>
        )}
      />

      <section className='grid gap-6 lg:grid-cols-2'>
        <Card size='md'>
          <CardHeader className='space-y-2'>
            <CardTitle>Card 组件示例</CardTitle>
            <CardDescription>
              用于构建聚合信息的容器，支持 header/actions/content 插槽。
            </CardDescription>
          </CardHeader>
          <CardContent className='space-y-3 text-sm text-secondary-600'>
            <p>本示例展示了默认样式的 Card，适合概览信息或嵌套表单内容。</p>
            <ul className='space-y-2'>
              <li>
                • 支持 <code>variant=&quot;default | emphasis | borderless&quot;</code>
              </li>
              <li>
                • 通过 <code>size=&quot;sm | md | lg&quot;</code> 控制内边距密度
              </li>
              <li>
                • 可选 <code>loading</code> 与 <code>emptyState</code> 状态
              </li>
            </ul>
          </CardContent>
        </Card>

        <Card size='md' variant='emphasis'>
          <CardHeader className='space-y-2'>
            <CardTitle>强调态 Card</CardTitle>
            <CardDescription>使用品牌强调色突出提示与引导信息。</CardDescription>
          </CardHeader>
          <CardContent className='space-y-2 text-sm text-secondary-700'>
            <p>适用于登陆引导、功能空态和营销提示等场景。</p>
            <p>
              结合 <code>emptyState</code> 配置，可快捷生成“暂无数据”提示，保持品牌语调一致。
            </p>
          </CardContent>
        </Card>
      </section>

      <section className='grid gap-6 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]'>
        <Card size='md'>
          <CardHeader className='space-y-2'>
            <CardTitle>PageHeader 组件示例</CardTitle>
            <CardDescription>包含返回按钮、标题、描述与操作区，内置状态通知条。</CardDescription>
          </CardHeader>
          <CardContent className='space-y-3 text-sm text-secondary-600'>
            <p>在页面顶部使用，可保证多端排版一致性与辅助功能支持：</p>
            <ul className='space-y-2'>
              <li>
                • 状态条支持 <code>tone=&quot;success | warning | error | info&quot;</code>
              </li>
              <li>• 移动端按钮自动换行，操作区保持可点面积</li>
              <li>
                • 结合 <code>actions</code> slot 快速组合顶部操作
              </li>
            </ul>
          </CardContent>
        </Card>

        <Card size='md'>
          <CardHeader className='space-y-3'>
            <CardTitle>PageHeader 演示</CardTitle>
          </CardHeader>
          <CardContent>
            <PageHeader
              title='示例页面标题'
              description='通过 PageHeader 统一处理返回导航、描述信息与操作按钮。'
              backHref='/dashboard'
              actions={(
                <div className='flex items-center gap-2'>
                  <Link
                    href='/support'
                    className='inline-flex items-center rounded-full border border-slate-200 px-3 py-1.5 text-xs text-secondary-500 transition hover:text-secondary-700'
                  >
                    联系支持
                  </Link>
                  <button
                    type='button'
                    className='inline-flex items-center rounded-full bg-primary-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500'
                  >
                    新建项目
                  </button>
                </div>
              )}
              status={{ tone: 'info', message: '这是一个信息态提示，提供操作或说明。' }}
            />
          </CardContent>
        </Card>
      </section>

      <section className='space-y-4'>
        <Card size='md'>
          <CardHeader className='space-y-2'>
            <CardTitle>DataList 组件示例</CardTitle>
            <CardDescription>
              统一的表格/卡片双视图列表，内置分页、排序、状态提示与响应式布局。
            </CardDescription>
          </CardHeader>
          <CardContent className='space-y-4'>
            <div className='flex flex-wrap items-center gap-3 text-sm text-secondary-500'>
              <span>视图模式：</span>
              <button
                type='button'
                onClick={() => setViewMode('table')}
                className={`rounded-full px-3 py-1.5 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${viewMode === 'table' ? 'bg-primary-100 text-primary-700' : 'border border-slate-200 text-secondary-500'}`}
              >
                表格
              </button>
              <button
                type='button'
                onClick={() => setViewMode('card')}
                className={`rounded-full px-3 py-1.5 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${viewMode === 'card' ? 'bg-primary-100 text-primary-700' : 'border border-slate-200 text-secondary-500'}`}
              >
                卡片
              </button>

              <span className='ml-4'>排序：</span>
              <button
                type='button'
                onClick={() => setSortKey('status')}
                className={`rounded-full px-3 py-1.5 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${sortKey === 'status' ? 'bg-primary-100 text-primary-700' : 'border border-slate-200 text-secondary-500'}`}
              >
                状态优先
              </button>
              <button
                type='button'
                onClick={() => setSortKey('timeRemaining')}
                className={`rounded-full px-3 py-1.5 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${sortKey === 'timeRemaining' ? 'bg-primary-100 text-primary-700' : 'border border-slate-200 text-secondary-500'}`}
              >
                截止时间
              </button>
            </div>

            <DataList
              items={galleryItems}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              sortKey={sortKey}
              onSortChange={setSortKey}
              page={page}
              pageSize={PAGE_SIZE}
              onPaginationChange={(nextPage) => setPage(nextPage)}
              persona='creator'
            />
          </CardContent>
        </Card>
      </section>

      <section>
        <Card size='md'>
          <CardHeader className='space-y-2'>
            <CardTitle>文档 & 路径</CardTitle>
            <CardDescription>组件声明与设计规范位于以下文档，请在交付时同步更新。</CardDescription>
          </CardHeader>
          <CardContent className='space-y-2 text-sm text-secondary-600'>
            <p>
              • 设计规范：
              <Link
                href='/docs/front-end-spec.md#组件设计系统'
                className='ml-1 text-primary-600 underline'
              >
                docs/front-end-spec.md
              </Link>
            </p>
            <p>
              • 视觉指南：
              <Link
                href='/docs/front-end-spec.md#视觉设计规范'
                className='ml-1 text-primary-600 underline'
              >
                颜色与间距token
              </Link>
            </p>
            <p>
              • 示例数据：<code>apps/web/src/data/mock-projects.ts</code>
            </p>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
