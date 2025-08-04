import { z } from 'zod';
import { PaginationParams, SearchParams } from './common';
import { 
  CreatorApplicationSchema, 
  UserProfileSchema, 
  SocialLinkSchema 
} from '../entities/user';
import { 
  CreatePresaleProjectSchema, 
  CreateEventProjectSchema,
  ProjectUpdateSchema,
  ProjectCommentSchema 
} from '../entities/project';
import { 
  CreateOrderSchema, 
  PaymentInfoSchema, 
  RefundInfoSchema,
  ShippingAddressSchema 
} from '../entities/order';
import { 
  SupplierRequirementsSchema,
  ProductionOrderSchema,
  VenueRequirementsSchema,
  SupplierReviewSchema 
} from '../entities/supplier';

// ============ 用户相关请求 ============

// 创作者申请请求
export interface CreateCreatorApplicationRequest {
  personalInfo: {
    realName: string;
    idNumber: string;
    phone: string;
    address: string;
  };
  fanbaseSize: number;
  creationFields: string[];
  socialLinks: Array<{
    platform: string;
    url: string;
    verified?: boolean;
  }>;
  applicationReason: string;
  portfolios: string[]; // 文件ID数组
}

// 更新用户资料请求
export interface UpdateUserProfileRequest {
  displayName?: string;
  bio?: string;
  phone?: string;
  avatar?: string;
}

// 获取用户列表请求
export interface GetUsersRequest extends SearchParams {
  userType?: 'creator' | 'fan' | 'admin';
  status?: string;
  verificationStatus?: string;
}

// ============ 项目相关请求 ============

// 创建预售项目请求
export interface CreatePresaleProjectRequest {
  title: string;
  description: string;
  productType: string;
  targetQuantity: number;
  unitPrice: number;
  deadline: string; // ISO date string
  specifications: Array<{
    name: string;
    options: string[];
    required: boolean;
  }>;
  minOrderQuantity?: number;
  maxOrderQuantity?: number;
  estimatedDelivery: string; // ISO date string
  shippingInfo: {
    freeShippingThreshold?: number;
    shippingFee: number;
    supportedRegions: string[];
    estimatedDays: number;
  };
  designFiles: string[]; // 文件ID数组
  coverImage?: string; // 文件ID
}

// 创建活动项目请求
export interface CreateEventProjectRequest {
  title: string;
  description: string;
  eventDate: string; // ISO date string
  venue: {
    name: string;
    address: string;
    capacity: number;
    facilities: string[];
  };
  maxAttendees: number;
  ticketTypes: Array<{
    name: string;
    price: number;
    quantity: number;
    description?: string;
    benefits: string[];
  }>;
  eventDetails: {
    agenda: Array<{
      time: string;
      title: string;
      description: string;
      duration: number;
    }>;
    requirements: string[];
    notes: string[];
    cancellationPolicy: string;
  };
  coverImage?: string; // 文件ID
}

// 更新项目状态请求
export interface UpdateProjectStatusRequest {
  status: 'draft' | 'published' | 'active' | 'success' | 'failed' | 'cancelled';
  reason?: string;
}

// 获取项目列表请求
export interface GetProjectsRequest extends SearchParams {
  creatorId?: string;
  projectType?: 'presale' | 'event';
  status?: string;
  category?: string;
  priceRange?: {
    min: number;
    max: number;
  };
  location?: string;
}

// 项目更新请求
export interface CreateProjectUpdateRequest {
  title: string;
  content: string;
  images?: string[]; // 文件ID数组
}

// 项目评论请求
export interface CreateProjectCommentRequest {
  content: string;
  rating?: number;
  parentId?: string; // 回复评论的ID
}

// ============ 订单相关请求 ============

// 创建订单请求
export interface CreateOrderRequest {
  projectId: string;
  items: Array<{
    projectId: string;
    productType?: string;
    ticketTypeId?: string;
    quantity: number;
    unitPrice: number;
    specifications?: Record<string, string>;
    customization?: string;
  }>;
  shippingAddress?: {
    recipientName: string;
    phone: string;
    province: string;
    city: string;
    district: string;
    address: string;
    postalCode?: string;
  };
  notes?: string;
}

// 支付订单请求
export interface PayOrderRequest {
  method: 'alipay' | 'wechat' | 'bank_card' | 'balance';
  amount: number;
  currency?: string;
  returnUrl?: string;
  notifyUrl?: string;
}

// 申请退款请求
export interface RefundOrderRequest {
  amount: number;
  reason: string;
  refundMethod: 'alipay' | 'wechat' | 'bank_card' | 'balance';
}

// 获取订单列表请求
export interface GetOrdersRequest extends SearchParams {
  userId?: string;
  projectId?: string;
  status?: string;
  paymentStatus?: string;
  orderType?: 'presale' | 'event';
  dateRange?: {
    start: string;
    end: string;
  };
}

// 更新配送地址请求
export interface UpdateShippingAddressRequest {
  recipientName: string;
  phone: string;
  province: string;
  city: string;
  district: string;
  address: string;
  postalCode?: string;
  isDefault?: boolean;
}

// ============ 供应商相关请求 ============

// 获取推荐供应商请求
export interface GetRecommendedSuppliersRequest {
  type: 'designer' | 'manufacturer' | 'venue' | 'logistics' | 'printing';
  productType?: string;
  quantity?: number;
  budget?: {
    min: number;
    max: number;
  };
  deadline: string; // ISO date string
  location?: string;
  specifications?: Record<string, any>;
  qualityRequirements?: string[];
}

// 创建生产订单请求
export interface CreateProductionOrderRequest {
  projectId: string;
  supplierId: string;
  productType: string;
  quantity: number;
  unitPrice: number;
  specifications: Record<string, any>;
  requirements: string[];
  deadline: string; // ISO date string
  designFiles: string[]; // 文件ID数组
}

// 场地预订请求
export interface CreateVenueBookingRequest {
  venueId: string;
  eventId: string;
  eventDate: string; // ISO date string
  startTime: string;
  endTime: string;
  attendeeCount: number;
  requirements: string[];
  services: Array<{
    name: string;
    quantity: number;
  }>;
}

// 供应商评价请求
export interface CreateSupplierReviewRequest {
  supplierId: string;
  projectId: string;
  rating: number;
  qualityRating: number;
  serviceRating: number;
  deliveryRating: number;
  priceRating: number;
  comment: string;
  images?: string[]; // 文件ID数组
  pros: string[];
  cons: string[];
  wouldRecommend: boolean;
}

// ============ 数据分析相关请求 ============

// 获取创作者报告请求
export interface GetCreatorReportRequest {
  creatorId: string;
  period: 'week' | 'month' | 'quarter' | 'year';
  startDate?: string;
  endDate?: string;
  metrics?: string[]; // 指定需要的指标
}

// 获取项目分析请求
export interface GetProjectAnalyticsRequest {
  projectId: string;
  metrics?: string[];
  period?: 'day' | 'week' | 'month';
}

// 获取粉丝画像请求
export interface GetFanProfileRequest {
  creatorId: string;
  segmentation?: 'age' | 'location' | 'spending' | 'engagement';
}

// ============ 文件上传相关请求 ============

// 文件上传请求
export interface FileUploadRequest {
  file: File | Buffer;
  filename: string;
  mimeType: string;
  category: 'avatar' | 'design' | 'portfolio' | 'product' | 'document';
  isPublic?: boolean;
}

// 批量文件上传请求
export interface BatchFileUploadRequest {
  files: FileUploadRequest[];
}

// ============ 通知相关请求 ============

// 发送通知请求
export interface SendNotificationRequest {
  recipients: string[]; // 用户ID数组
  type: 'email' | 'sms' | 'push' | 'in_app';
  title: string;
  content: string;
  data?: Record<string, any>;
  scheduledAt?: string; // ISO date string
}

// 获取通知列表请求
export interface GetNotificationsRequest extends PaginationParams {
  userId: string;
  type?: string;
  status?: 'unread' | 'read' | 'archived';
  dateRange?: {
    start: string;
    end: string;
  };
}

// ============ Zod 验证模式 ============

export const CreateCreatorApplicationRequestSchema = CreatorApplicationSchema.extend({
  portfolios: z.array(z.string().uuid()),
});

export const UpdateUserProfileRequestSchema = UserProfileSchema.partial();

export const CreatePresaleProjectRequestSchema = CreatePresaleProjectSchema.extend({
  deadline: z.string().datetime(),
  estimatedDelivery: z.string().datetime(),
  designFiles: z.array(z.string().uuid()),
  coverImage: z.string().uuid().optional(),
});

export const CreateEventProjectRequestSchema = CreateEventProjectSchema.extend({
  eventDate: z.string().datetime(),
  coverImage: z.string().uuid().optional(),
});

export const CreateOrderRequestSchema = CreateOrderSchema.extend({
  items: z.array(z.object({
    projectId: z.string().uuid(),
    productType: z.string().optional(),
    ticketTypeId: z.string().uuid().optional(),
    quantity: z.number().min(1),
    unitPrice: z.number().min(0),
    specifications: z.record(z.string()).optional(),
    customization: z.string().optional(),
  })),
});

export const PayOrderRequestSchema = PaymentInfoSchema;

export const RefundOrderRequestSchema = RefundInfoSchema;

export const GetRecommendedSuppliersRequestSchema = SupplierRequirementsSchema.extend({
  deadline: z.string().datetime(),
});

export const CreateProductionOrderRequestSchema = ProductionOrderSchema.extend({
  deadline: z.string().datetime(),
  designFiles: z.array(z.string().uuid()),
});

export const CreateSupplierReviewRequestSchema = SupplierReviewSchema.extend({
  supplierId: z.string().uuid(),
  projectId: z.string().uuid(),
  images: z.array(z.string().uuid()).optional(),
});

export const FileUploadRequestSchema = z.object({
  filename: z.string().min(1),
  mimeType: z.string().min(1),
  category: z.enum(['avatar', 'design', 'portfolio', 'product', 'document']),
  isPublic: z.boolean().default(false),
});

export const SendNotificationRequestSchema = z.object({
  recipients: z.array(z.string().uuid()).min(1),
  type: z.enum(['email', 'sms', 'push', 'in_app']),
  title: z.string().min(1).max(200),
  content: z.string().min(1).max(5000),
  data: z.record(z.any()).optional(),
  scheduledAt: z.string().datetime().optional(),
});