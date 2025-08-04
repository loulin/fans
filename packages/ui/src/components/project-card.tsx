import * as React from 'react'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from './ui/card'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
import { Progress } from './ui/progress'
import { formatCurrency, formatDate, cn } from '../lib/utils'

export interface ProjectCardProps {
  id: string
  title: string
  description: string
  creatorName: string
  creatorAvatar?: string
  coverImage?: string
  projectType: 'presale' | 'event'
  status: 'draft' | 'active' | 'completed' | 'failed'
  targetAmount?: number
  currentAmount?: number
  targetQuantity?: number
  currentQuantity?: number
  deadline: Date
  unitPrice: number
  className?: string
  onSupport?: (projectId: string) => void
  onView?: (projectId: string) => void
}

const statusConfig = {
  draft: { label: '草稿', variant: 'secondary' as const },
  active: { label: '进行中', variant: 'default' as const },
  completed: { label: '已完成', variant: 'success' as const },
  failed: { label: '已失败', variant: 'destructive' as const },
}

const typeConfig = {
  presale: { label: '预售', icon: '🛍️' },
  event: { label: '活动', icon: '🎉' },
}

export function ProjectCard({
  id,
  title,
  description,
  creatorName,
  creatorAvatar,
  coverImage,
  projectType,
  status,
  targetAmount,
  currentAmount = 0,
  targetQuantity,
  currentQuantity = 0,
  deadline,
  unitPrice,
  className,
  onSupport,
  onView,
}: ProjectCardProps) {
  const progress = React.useMemo(() => {
    if (projectType === 'presale' && targetQuantity) {
      return (currentQuantity / targetQuantity) * 100
    }
    if (targetAmount) {
      return (currentAmount / targetAmount) * 100
    }
    return 0
  }, [projectType, targetQuantity, currentQuantity, targetAmount, currentAmount])

  const isExpired = new Date() > deadline
  const canSupport = status === 'active' && !isExpired

  return (
    <Card className={cn('overflow-hidden transition-shadow hover:shadow-lg', className)}>
      {coverImage && (
        <div className="aspect-video overflow-hidden">
          <img
            src={coverImage}
            alt={title}
            className="h-full w-full object-cover transition-transform hover:scale-105"
          />
        </div>
      )}
      
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <Badge variant={statusConfig[status].variant}>
              {statusConfig[status].label}
            </Badge>
            <Badge variant="outline">
              {typeConfig[projectType].icon} {typeConfig[projectType].label}
            </Badge>
          </div>
          <div className="text-right">
            <div className="text-lg font-bold text-primary">
              {formatCurrency(unitPrice)}
            </div>
            {projectType === 'presale' && (
              <div className="text-xs text-muted-foreground">单价</div>
            )}
          </div>
        </div>
        
        <CardTitle className="line-clamp-2">{title}</CardTitle>
        
        <div className="flex items-center gap-2">
          {creatorAvatar && (
            <img
              src={creatorAvatar}
              alt={creatorName}
              className="h-6 w-6 rounded-full"
            />
          )}
          <span className="text-sm text-muted-foreground">by {creatorName}</span>
        </div>
      </CardHeader>

      <CardContent className="pb-3">
        <p className="line-clamp-3 text-sm text-muted-foreground mb-4">
          {description}
        </p>

        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">进度</span>
            <span className="font-medium">{Math.round(progress)}%</span>
          </div>
          
          <Progress value={progress} className="h-2" />
          
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <div className="text-muted-foreground">
                {projectType === 'presale' ? '已支持' : '当前金额'}
              </div>
              <div className="font-medium">
                {projectType === 'presale' 
                  ? `${currentQuantity}/${targetQuantity || 0}` 
                  : formatCurrency(currentAmount)
                }
              </div>
            </div>
            <div>
              <div className="text-muted-foreground">截止时间</div>
              <div className={cn(
                'font-medium',
                isExpired && 'text-destructive'
              )}>
                {formatDate(deadline)}
              </div>
            </div>
          </div>
        </div>
      </CardContent>

      <CardFooter className="gap-2">
        <Button
          variant="outline"
          size="sm"
          className="flex-1"
          onClick={() => onView?.(id)}
        >
          查看详情
        </Button>
        <Button
          size="sm"
          className="flex-1"
          disabled={!canSupport}
          onClick={() => onSupport?.(id)}
        >
          {projectType === 'presale' ? '立即支持' : '购买门票'}
        </Button>
      </CardFooter>
    </Card>
  )
}