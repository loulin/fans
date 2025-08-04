import { ApiClient } from '../core/client';
import {
  GetCreatorReportRequest,
  GetProjectAnalyticsRequest,
  GetFanProfileRequest,
} from '@fan-creator/types';

// 创作者报告
export interface CreatorReport {
  creatorId: string;
  period: {
    start: string;
    end: string;
  };
  overview: {
    totalProjects: number;
    activeProjects: number;
    completedProjects: number;
    totalRevenue: number;
    totalFans: number;
    newFans: number;
  };
  projectPerformance: {
    successRate: number;
    averageProgress: number;
    topPerformingProjects: Array<{
      projectId: string;
      title: string;
      progress: number;
      revenue: number;
    }>;
  };
  fanEngagement: {
    totalViews: number;
    totalLikes: number;
    totalComments: number;
    engagementRate: number;
    topFanRegions: string[];
  };
  financialSummary: {
    grossRevenue: number;
    platformFee: number;
    netRevenue: number;
    pendingWithdrawal: number;
    withdrawnAmount: number;
  };
  recommendations: string[];
}

// 项目分析
export interface ProjectAnalytics {
  projectId: string;
  period: {
    start: string;
    end: string;
  };
  performance: {
    views: number;
    likes: number;
    shares: number;
    comments: number;
    conversionRate: number;
  };
  sales: {
    totalOrders: number;
    totalRevenue: number;
    averageOrderValue: number;
    refundRate: number;
  };
  audience: {
    demographics: {
      ageGroups: Record<string, number>;
      genderDistribution: Record<string, number>;
      locationDistribution: Record<string, number>;
    };
    behavior: {
      peakViewingHours: number[];
      averageSessionDuration: number;
      returnVisitorRate: number;
    };
  };
  trends: Array<{
    date: string;
    views: number;
    orders: number;
    revenue: number;
  }>;
}

// 粉丝画像
export interface FanProfile {
  creatorId: string;
  totalFans: number;
  demographics: {
    ageDistribution: Record<string, number>;
    genderDistribution: Record<string, number>;
    locationDistribution: Record<string, number>;
    incomeDistribution: Record<string, number>;
  };
  behavior: {
    averageSpending: number;
    purchaseFrequency: number;
    preferredCategories: string[];
    engagementLevel: 'low' | 'medium' | 'high';
  };
  segments: Array<{
    name: string;
    size: number;
    characteristics: string[];
    averageSpending: number;
  }>;
  insights: string[];
}

// 平台统计
export interface PlatformStats {
  overview: {
    totalUsers: number;
    totalCreators: number;
    totalProjects: number;
    totalRevenue: number;
    activeProjects: number;
  };
  growth: {
    userGrowthRate: number;
    revenueGrowthRate: number;
    projectGrowthRate: number;
  };
  performance: {
    averageProjectSuccessRate: number;
    averageCreatorRevenue: number;
    platformFeeRevenue: number;
  };
  trends: Array<{
    date: string;
    newUsers: number;
    newProjects: number;
    revenue: number;
  }>;
}

export class AnalyticsService {
  constructor(private client: ApiClient) {}

  // 获取创作者报告
  async getCreatorReport(params: GetCreatorReportRequest): Promise<CreatorReport> {
    return this.client.get<CreatorReport>(`/analytics/creators/${params.creatorId}/report`, {
      params: {
        period: params.period,
        startDate: params.startDate,
        endDate: params.endDate,
        metrics: params.metrics,
      },
    });
  }

  // 获取项目分析
  async getProjectAnalytics(params: GetProjectAnalyticsRequest): Promise<ProjectAnalytics> {
    return this.client.get<ProjectAnalytics>(`/analytics/projects/${params.projectId}/stats`, {
      params: {
        metrics: params.metrics,
        period: params.period,
      },
    });
  }

  // 获取粉丝画像
  async getFanProfile(params: GetFanProfileRequest): Promise<FanProfile> {
    return this.client.get<FanProfile>(`/analytics/creators/${params.creatorId}/fan-profile`, {
      params: {
        segmentation: params.segmentation,
      },
    });
  }

  // 获取平台统计（管理员功能）
  async getPlatformStats(params?: {
    period?: 'day' | 'week' | 'month' | 'year';
    startDate?: string;
    endDate?: string;
  }): Promise<PlatformStats> {
    return this.client.get<PlatformStats>('/analytics/platform/stats', { params });
  }

  // 记录用户行为事件
  async trackEvent(data: {
    event: string;
    userId?: string;
    projectId?: string;
    properties?: Record<string, any>;
    timestamp?: string;
  }): Promise<void> {
    await this.client.post('/analytics/events', data);
  }

  // 批量记录用户行为事件
  async trackEvents(events: Array<{
    event: string;
    userId?: string;
    projectId?: string;
    properties?: Record<string, any>;
    timestamp?: string;
  }>): Promise<void> {
    await this.client.post('/analytics/events/batch', { events });
  }

  // 获取实时统计
  async getRealTimeStats(params?: {
    creatorId?: string;
    projectId?: string;
    metrics?: string[];
  }): Promise<{
    onlineUsers: number;
    activeProjects: number;
    todayOrders: number;
    todayRevenue: number;
    recentEvents: Array<{
      event: string;
      timestamp: string;
      data: Record<string, any>;
    }>;
  }> {
    return this.client.get('/analytics/realtime', { params });
  }

  // 获取转化漏斗分析
  async getFunnelAnalysis(params: {
    projectId?: string;
    creatorId?: string;
    startDate: string;
    endDate: string;
    steps: string[];
  }): Promise<{
    totalUsers: number;
    steps: Array<{
      step: string;
      users: number;
      conversionRate: number;
      dropOffRate: number;
    }>;
    overallConversionRate: number;
  }> {
    return this.client.post('/analytics/funnel', params);
  }

  // 获取用户留存分析
  async getRetentionAnalysis(params: {
    creatorId?: string;
    cohortType: 'daily' | 'weekly' | 'monthly';
    startDate: string;
    endDate: string;
  }): Promise<{
    cohorts: Array<{
      cohortDate: string;
      totalUsers: number;
      retentionRates: number[]; // 各时期的留存率
    }>;
    averageRetentionRate: number;
  }> {
    return this.client.get('/analytics/retention', { params });
  }

  // 获取收入分析
  async getRevenueAnalysis(params: {
    creatorId?: string;
    period: 'day' | 'week' | 'month' | 'year';
    startDate: string;
    endDate: string;
    groupBy?: 'project' | 'category' | 'region';
  }): Promise<{
    totalRevenue: number;
    revenueGrowth: number;
    breakdown: Array<{
      date: string;
      revenue: number;
      orders: number;
      averageOrderValue: number;
    }>;
    topPerformers: Array<{
      id: string;
      name: string;
      revenue: number;
      percentage: number;
    }>;
  }> {
    return this.client.get('/analytics/revenue', { params });
  }

  // 获取用户行为分析
  async getUserBehaviorAnalysis(params: {
    creatorId?: string;
    projectId?: string;
    startDate: string;
    endDate: string;
    events?: string[];
  }): Promise<{
    totalEvents: number;
    uniqueUsers: number;
    averageSessionDuration: number;
    bounceRate: number;
    topEvents: Array<{
      event: string;
      count: number;
      uniqueUsers: number;
    }>;
    userJourney: Array<{
      step: string;
      users: number;
      averageTime: number;
    }>;
  }> {
    return this.client.get('/analytics/user-behavior', { params });
  }

  // 获取地理分布分析
  async getGeographicAnalysis(params: {
    creatorId?: string;
    projectId?: string;
    startDate: string;
    endDate: string;
    level: 'country' | 'province' | 'city';
  }): Promise<{
    totalUsers: number;
    distribution: Array<{
      location: string;
      users: number;
      orders: number;
      revenue: number;
      percentage: number;
    }>;
    topRegions: Array<{
      location: string;
      users: number;
      revenue: number;
    }>;
  }> {
    return this.client.get('/analytics/geographic', { params });
  }

  // 导出分析报告
  async exportReport(params: {
    type: 'creator' | 'project' | 'platform';
    id?: string;
    format: 'pdf' | 'excel' | 'csv';
    startDate: string;
    endDate: string;
    metrics?: string[];
  }): Promise<{
    downloadUrl: string;
    expiresAt: string;
  }> {
    return this.client.post('/analytics/export', params);
  }

  // 获取自定义指标
  async getCustomMetrics(params: {
    creatorId?: string;
    projectId?: string;
    metrics: Array<{
      name: string;
      formula: string;
      filters?: Record<string, any>;
    }>;
    startDate: string;
    endDate: string;
    groupBy?: string;
  }): Promise<{
    results: Array<{
      metric: string;
      value: number;
      trend: number;
      breakdown?: Array<{
        dimension: string;
        value: number;
      }>;
    }>;
  }> {
    return this.client.post('/analytics/custom-metrics', params);
  }
}