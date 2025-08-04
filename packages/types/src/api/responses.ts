import { 
  User, 
  UserProfile, 
  Creator, 
  Fan, 
  CreatorApplication 
} from '../entities/user';
import { 
  Project, 
  PresaleProject, 
  EventProject, 
  ProjectDetails,
  ProjectUpdate,
  ProjectComment,
  PricingSuggestion,
  ProjectStats 
} from '../entities/project';
import { 
  Order, 
  PaymentResult, 
  RefundResult, 
  OrderShippingInfo, 
  ElectronicTicket,
  OrderStats 
} from '../entities/order';
import { 
  Supplier, 
  ProductionOrder, 
  VenueBooking, 
  SupplierReview,
  SupplierStats 
} from '../entities/supplier';
import { 
  ApiSuccessResponse, 
  PaginatedResponse, 
  FileUploadResponse 
} from './common';

// ============ 用户相关响应 ============

// 用户资料响应
export interface GetUserProfileResponse extends ApiSuccessResponse<UserProfile> {}

// 创作者详情响应
export interface GetCreatorResponse extends ApiSuccessResponse<Creator> {}

// 粉丝详情响应
export interface GetFanResponse extends ApiSuccessResponse<Fan> {}

// 用户列表响应
export interface GetUsersResponse extends ApiSuccessResponse<PaginatedResponse<UserProfile>> {}

// 创作者申请响应
export interface CreateCreatorApplicationResponse extends ApiSuccessResponse<CreatorApplication> {}

// 创作者申请列表响应
export interface GetCreatorApplicationsResponse extends ApiSuccessResponse<PaginatedResponse<CreatorApplication>> {}

// 审核创作者申请响应
export interface ReviewCreatorApplicationResponse extends ApiSuccessResponse<CreatorApplication> {}

// ============ 项目相关响应 ============

// 项目详情响应
export interface GetProjectResponse extends ApiSuccessResponse<ProjectDetails> {}

// 预售项目响应
export interface GetPresaleProjectResponse extends ApiSuccessResponse<PresaleProject> {}

// 活动项目响应
export interface GetEventProjectResponse extends ApiSuccessResponse<EventProject> {}

// 项目列表响应
export interface GetProjectsResponse extends ApiSuccessResponse<PaginatedResponse<Project>> {}

// 创建项目响应
export interface CreateProjectResponse extends ApiSuccessResponse<Project> {}

// 更新项目响应
export interface UpdateProjectResponse extends ApiSuccessResponse<Project> {}

// 项目更新列表响应
export interface GetProjectUpdatesResponse extends ApiSuccessResponse<PaginatedResponse<ProjectUpdate>> {}

// 创建项目更新响应
export interface CreateProjectUpdateResponse extends ApiSuccessResponse<ProjectUpdate> {}

// 项目评论列表响应
export interface GetProjectCommentsResponse extends ApiSuccessResponse<PaginatedResponse<ProjectComment>> {}

// 创建项目评论响应
export interface CreateProjectCommentResponse extends ApiSuccessResponse<ProjectComment> {}

// 定价建议响应
export interface GetPricingSuggestionResponse extends ApiSuccessResponse<PricingSuggestion> {}

// 项目统计响应
export interface GetProjectStatsResponse extends ApiSuccessResponse<ProjectStats> {}

// 创作者项目列表响应
export interface GetCreatorProjectsResponse extends ApiSuccessResponse<PaginatedResponse<Project>> {}

// ============ 订单相关响应 ============

// 订单详情响应
export interface GetOrderResponse extends ApiSuccessResponse<Order> {}

// 订单列表响应
export interface GetOrdersResponse extends ApiSuccessResponse<PaginatedResponse<Order>> {}

// 创建订单响应
export interface CreateOrderResponse extends ApiSuccessResponse<Order> {}

// 支付订单响应
export interface PayOrderResponse extends ApiSuccessResponse<PaymentResult> {}

// 退款响应
export interface RefundOrderResponse extends ApiSuccessResponse<RefundResult> {}

// 物流信息响应
export interface GetShippingInfoResponse extends ApiSuccessResponse<OrderShippingInfo> {}

// 电子票响应
export interface GetElectronicTicketResponse extends ApiSuccessResponse<ElectronicTicket> {}

// 电子票列表响应
export interface GetElectronicTicketsResponse extends ApiSuccessResponse<ElectronicTicket[]> {}

// 核销电子票响应
export interface VerifyTicketResponse extends ApiSuccessResponse<{
  ticket: ElectronicTicket;
  verified: boolean;
  message: string;
}> {}

// 订单统计响应
export interface GetOrderStatsResponse extends ApiSuccessResponse<OrderStats> {}

// 用户订单历史响应
export interface GetUserOrdersResponse extends ApiSuccessResponse<PaginatedResponse<Order>> {}

// ============ 供应商相关响应 ============

// 供应商详情响应
export interface GetSupplierResponse extends ApiSuccessResponse<Supplier> {}

// 供应商列表响应
export interface GetSuppliersResponse extends ApiSuccessResponse<PaginatedResponse<Supplier>> {}

// 推荐供应商响应
export interface GetRecommendedSuppliersResponse extends ApiSuccessResponse<Supplier[]> {}

// 生产订单响应
export interface GetProductionOrderResponse extends ApiSuccessResponse<ProductionOrder> {}

// 生产订单列表响应
export interface GetProductionOrdersResponse extends ApiSuccessResponse<PaginatedResponse<ProductionOrder>> {}

// 创建生产订单响应
export interface CreateProductionOrderResponse extends ApiSuccessResponse<ProductionOrder> {}

// 场地预订响应
export interface GetVenueBookingResponse extends ApiSuccessResponse<VenueBooking> {}

// 创建场地预订响应
export interface CreateVenueBookingResponse extends ApiSuccessResponse<VenueBooking> {}

// 供应商评价列表响应
export interface GetSupplierReviewsResponse extends ApiSuccessResponse<PaginatedResponse<SupplierReview>> {}

// 创建供应商评价响应
export interface CreateSupplierReviewResponse extends ApiSuccessResponse<SupplierReview> {}

// 供应商统计响应
export interface GetSupplierStatsResponse extends ApiSuccessResponse<SupplierStats> {}

// ============ 数据分析相关响应 ============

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

// 创作者报告响应
export interface GetCreatorReportResponse extends ApiSuccessResponse<CreatorReport> {}

// 项目分析响应
export interface GetProjectAnalyticsResponse extends ApiSuccessResponse<ProjectAnalytics> {}

// 粉丝画像响应
export interface GetFanProfileResponse extends ApiSuccessResponse<FanProfile> {}

// 平台统计响应
export interface GetPlatformStatsResponse extends ApiSuccessResponse<PlatformStats> {}

// ============ 文件相关响应 ============

// 文件上传响应
export interface UploadFileResponse extends ApiSuccessResponse<FileUploadResponse> {}

// 批量文件上传响应
export interface BatchUploadFilesResponse extends ApiSuccessResponse<FileUploadResponse[]> {}

// 文件列表响应
export interface GetFilesResponse extends ApiSuccessResponse<PaginatedResponse<FileUploadResponse>> {}

// ============ 通知相关响应 ============

// 通知信息
export interface Notification {
  id: string;
  userId: string;
  type: 'email' | 'sms' | 'push' | 'in_app';
  title: string;
  content: string;
  data?: Record<string, any>;
  status: 'unread' | 'read' | 'archived';
  createdAt: string;
  readAt?: string;
}

// 通知列表响应
export interface GetNotificationsResponse extends ApiSuccessResponse<PaginatedResponse<Notification>> {}

// 发送通知响应
export interface SendNotificationResponse extends ApiSuccessResponse<{
  notificationId: string;
  recipients: string[];
  status: 'sent' | 'scheduled' | 'failed';
  scheduledAt?: string;
}> {}

// 标记通知已读响应
export interface MarkNotificationReadResponse extends ApiSuccessResponse<Notification> {}

// 通知统计响应
export interface GetNotificationStatsResponse extends ApiSuccessResponse<{
  total: number;
  unread: number;
  read: number;
  archived: number;
}> {}

// ============ 系统相关响应 ============

// 健康检查响应
export interface HealthCheckResponse extends ApiSuccessResponse<{
  status: 'healthy' | 'unhealthy';
  timestamp: string;
  services: Record<string, {
    status: 'up' | 'down';
    responseTime?: number;
    error?: string;
  }>;
}> {}

// 系统配置响应
export interface GetSystemConfigResponse extends ApiSuccessResponse<{
  version: string;
  environment: string;
  features: Record<string, boolean>;
  limits: {
    maxFileSize: number;
    maxProjectsPerCreator: number;
    maxOrdersPerUser: number;
  };
  paymentMethods: string[];
  supportedRegions: string[];
}> {}

// 版本信息响应
export interface GetVersionResponse extends ApiSuccessResponse<{
  version: string;
  buildTime: string;
  gitCommit: string;
  environment: string;
}> {}

// ============ 认证相关响应 ============

// 登录响应
export interface LoginResponse extends ApiSuccessResponse<{
  user: UserProfile;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}> {}

// 刷新令牌响应
export interface RefreshTokenResponse extends ApiSuccessResponse<{
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}> {}

// 登出响应
export interface LogoutResponse extends ApiSuccessResponse<{
  message: string;
}> {}

// 用户权限响应
export interface GetUserPermissionsResponse extends ApiSuccessResponse<{
  permissions: string[];
  roles: string[];
}> {}