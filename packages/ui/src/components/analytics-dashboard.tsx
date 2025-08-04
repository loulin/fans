import * as React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Progress } from './ui/progress'
import { Badge } from './ui/badge'
import { formatCurrency, formatDate, cn } from '../lib/utils'
import { TrendingUp, TrendingDown, Users, ShoppingBag, Calendar, DollarSign } from 'lucide-react'

export interface AnalyticsData {
  totalRevenue: number
  revenueChange: number
  totalProjects: number
  projectsChange: number
  totalFans: number
  fansChange: number
  activeProjects: number
  recentProjects: {
    id: string
    title: string
    type: 'presale' | 'event'
    status: 'active' | 'completed' | 'failed'
    revenue: number
    progress: number
    deadline: Date
  }[]
  topPerformingProjects: {
    id: string
    title: string
    revenue: number
    supporterCount: number
  }[]
  fanDemographics: {
    ageGroups: { range: string; percentage: number }[]
    interests: { category: string; percentage: number }[]
  }
}

export interface AnalyticsDashboardProps {
  data: AnalyticsData
  period: 'week' | 'month' | 'quarter' | 'year'
  onPeriodChange?: (period: 'week' | 'month' | 'quarter' | 'year') => void
  className?: string
}

const periodLabels = {
  week: '本周',
  month: '本月',
  quarter: '本季度',
  year: '本年',
}

function MetricCard({
  title,
  value,
  change,
  icon: Icon,
  formatter = (v) => v.toString(),
}: {
  title: string
  value: number
  change: number
  icon: React.ComponentType<{ className?: string }>
  formatter?: (value: number) => string
}) {
  const isPositive = change >= 0

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{formatter(value)}</div>
        <div className="flex items-center text-xs text-muted-foreground">
          {isPositive ? (
            <TrendingUp className="mr-1 h-3 w-3 text-green-500" />
          ) : (
            <TrendingDown className="mr-1 h-3 w-3 text-red-500" />
          )}
          <span className={isPositive ? 'text-green-500' : 'text-red-500'}>
            {isPositive ? '+' : ''}{change.toFixed(1)}%
          </span>
          <span className="ml-1">vs 上期</span>
        </div>
      </CardContent>
    </Card>
  )
}

export function AnalyticsDashboard({
  data,
  period,
  onPeriodChange,
  className,
}: AnalyticsDashboardProps) {
  return (
    <div className={cn('space-y-6', className)}>
      {/* 时间段选择 */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">数据概览</h2>
        <div className="flex gap-2">
          {Object.entries(periodLabels).map(([key, label]) => (
            <button
              key={key}
              onClick={() => onPeriodChange?.(key as any)}
              className={cn(
                'px-3 py-1 text-sm rounded-md transition-colors',
                period === key
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted hover:bg-muted/80'
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* 核心指标 */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="总收入"
          value={data.totalRevenue}
          change={data.revenueChange}
          icon={DollarSign}
          formatter={formatCurrency}
        />
        <MetricCard
          title="项目数量"
          value={data.totalProjects}
          change={data.projectsChange}
          icon={ShoppingBag}
        />
        <MetricCard
          title="粉丝数量"
          value={data.totalFans}
          change={data.fansChange}
          icon={Users}
        />
        <MetricCard
          title="进行中项目"
          value={data.activeProjects}
          change={0}
          icon={Calendar}
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* 最近项目 */}
        <Card>
          <CardHeader>
            <CardTitle>最近项目</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {data.recentProjects.map((project) => (
              <div key={project.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <h4 className="font-medium text-sm">{project.title}</h4>
                    <Badge variant={project.type === 'presale' ? 'default' : 'secondary'}>
                      {project.type === 'presale' ? '预售' : '活动'}
                    </Badge>
                    <Badge
                      variant={
                        project.status === 'active'
                          ? 'default'
                          : project.status === 'completed'
                          ? 'success'
                          : 'destructive'
                      }
                    >
                      {project.status === 'active'
                        ? '进行中'
                        : project.status === 'completed'
                        ? '已完成'
                        : '已失败'}
                    </Badge>
                  </div>
                  <div className="text-sm font-medium">
                    {formatCurrency(project.revenue)}
                  </div>
                </div>
                
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>进度: {Math.round(project.progress)}%</span>
                    <span>截止: {formatDate(project.deadline)}</span>
                  </div>
                  <Progress value={project.progress} className="h-1" />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* 表现最佳项目 */}
        <Card>
          <CardHeader>
            <CardTitle>表现最佳项目</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {data.topPerformingProjects.map((project, index) => (
              <div key={project.id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-medium">
                    {index + 1}
                  </div>
                  <div>
                    <h4 className="font-medium text-sm">{project.title}</h4>
                    <p className="text-xs text-muted-foreground">
                      {project.supporterCount} 位支持者
                    </p>
                  </div>
                </div>
                <div className="text-sm font-medium">
                  {formatCurrency(project.revenue)}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* 粉丝画像 */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>粉丝年龄分布</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {data.fanDemographics.ageGroups.map((group) => (
              <div key={group.range} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>{group.range}</span>
                  <span className="font-medium">{group.percentage}%</span>
                </div>
                <Progress value={group.percentage} className="h-2" />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>粉丝兴趣分布</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {data.fanDemographics.interests.map((interest) => (
              <div key={interest.category} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>{interest.category}</span>
                  <span className="font-medium">{interest.percentage}%</span>
                </div>
                <Progress value={interest.percentage} className="h-2" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}