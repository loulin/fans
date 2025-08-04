import { z } from 'zod';

// 供应商类型枚举
export enum SupplierType {
  DESIGNER = 'designer',
  MANUFACTURER = 'manufacturer',
  VENUE = 'venue',
  LOGISTICS = 'logistics',
  PRINTING = 'printing',
}

// 供应商状态枚举
export enum SupplierStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
  PENDING_REVIEW = 'pending_review',
}

// 生产订单状态枚举
export enum ProductionOrderStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  IN_PRODUCTION = 'in_production',
  QUALITY_CHECK = 'quality_check',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  DELAYED = 'delayed',
}

// 基础供应商接口
export interface Supplier {
  id: string;
  name: string;
  type: SupplierType;
  description: string;
  logo?: string;
  contactInfo: ContactInfo;
  address: Address;
  capabilities: string[];
  specialties: string[];
  certifications: string[];
  rating: number;
  reviewCount: number;
  status: SupplierStatus;
  businessLicense: string;
  taxId: string;
  bankInfo: SupplierBankInfo;
  priceRange: PriceRange;
  leadTime: LeadTime;
  minimumOrder: MinimumOrder;
  qualityStandards: string[];
  portfolios: Portfolio[];
  createdAt: Date;
  updatedAt: Date;
}

// 联系信息
export interface ContactInfo {
  primaryContact: string;
  phone: string;
  email: string;
  wechat?: string;
  qq?: string;
  website?: string;
}

// 地址信息
export interface Address {
  province: string;
  city: string;
  district: string;
  address: string;
  postalCode: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
}

// 银行信息
export interface SupplierBankInfo {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  branchCode?: string;
}

// 价格范围
export interface PriceRange {
  min: number;
  max: number;
  currency: string;
  unit: string; // 如：件、平方米、小时
}

// 交付时间
export interface LeadTime {
  min: number; // 最短天数
  max: number; // 最长天数
  unit: 'days' | 'weeks';
  notes?: string;
}

// 最小订单量
export interface MinimumOrder {
  quantity: number;
  amount?: number;
  unit: string;
}

// 作品集
export interface Portfolio {
  id: string;
  title: string;
  description: string;
  images: string[];
  category: string;
  completedAt: Date;
  clientTestimonial?: string;
}

// 供应商需求
export interface SupplierRequirements {
  type: SupplierType;
  productType?: string;
  quantity?: number;
  budget?: {
    min: number;
    max: number;
  };
  deadline: Date;
  location?: string;
  specifications?: Record<string, any>;
  qualityRequirements?: string[];
}

// 生产订单
export interface ProductionOrder {
  id: string;
  projectId: string;
  supplierId: string;
  orderNumber: string;
  productType: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  specifications: Record<string, any>;
  designFiles: string[];
  requirements: string[];
  deadline: Date;
  status: ProductionOrderStatus;
  progress: ProductionProgress[];
  qualityCheckResults?: QualityCheckResult[];
  deliveryInfo?: DeliveryInfo;
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
}

// 生产进度
export interface ProductionProgress {
  stage: string;
  status: 'pending' | 'in_progress' | 'completed' | 'delayed';
  startedAt?: Date;
  completedAt?: Date;
  notes?: string;
  images?: string[];
  estimatedCompletion?: Date;
}

// 质量检查结果
export interface QualityCheckResult {
  checkDate: Date;
  inspector: string;
  passed: boolean;
  score: number;
  issues: QualityIssue[];
  images: string[];
  notes: string;
}

// 质量问题
export interface QualityIssue {
  category: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  quantity: number;
  resolved: boolean;
  resolution?: string;
}

// 交付信息
export interface DeliveryInfo {
  method: 'pickup' | 'delivery' | 'shipping';
  address?: Address;
  scheduledDate: Date;
  actualDate?: Date;
  trackingNumber?: string;
  carrier?: string;
  notes?: string;
}

// 场地预订
export interface VenueBooking {
  id: string;
  venueId: string;
  eventId: string;
  bookingNumber: string;
  eventDate: Date;
  startTime: string;
  endTime: string;
  attendeeCount: number;
  totalAmount: number;
  deposit: number;
  status: VenueBookingStatus;
  requirements: string[];
  services: VenueService[];
  cancellationPolicy: string;
  createdAt: Date;
  confirmedAt?: Date;
}

// 场地预订状态
export enum VenueBookingStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  CANCELLED = 'cancelled',
  COMPLETED = 'completed',
}

// 场地服务
export interface VenueService {
  name: string;
  description: string;
  price: number;
  unit: string;
  included: boolean;
}

// 场地需求
export interface VenueRequirements {
  eventDate: Date;
  startTime: string;
  endTime: string;
  attendeeCount: number;
  location?: string;
  budget?: {
    min: number;
    max: number;
  };
  facilities: string[];
  services: string[];
  accessibility?: string[];
}

// 供应商评价
export interface SupplierReview {
  id: string;
  supplierId: string;
  projectId: string;
  reviewerId: string;
  rating: number;
  qualityRating: number;
  serviceRating: number;
  deliveryRating: number;
  priceRating: number;
  comment: string;
  images?: string[];
  pros: string[];
  cons: string[];
  wouldRecommend: boolean;
  createdAt: Date;
}

// 供应商统计
export interface SupplierStats {
  totalOrders: number;
  completedOrders: number;
  averageRating: number;
  onTimeDeliveryRate: number;
  qualityPassRate: number;
  repeatCustomerRate: number;
  monthlyRevenue: number;
  topCategories: string[];
}

// Zod 验证模式
export const SupplierRequirementsSchema = z.object({
  type: z.nativeEnum(SupplierType),
  productType: z.string().optional(),
  quantity: z.number().min(1).optional(),
  budget: z.object({
    min: z.number().min(0),
    max: z.number().min(0),
  }).optional(),
  deadline: z.date().min(new Date()),
  location: z.string().optional(),
  specifications: z.record(z.any()).optional(),
  qualityRequirements: z.array(z.string()).optional(),
});

export const ProductionOrderSchema = z.object({
  projectId: z.string().uuid(),
  supplierId: z.string().uuid(),
  productType: z.string().min(1),
  quantity: z.number().min(1),
  unitPrice: z.number().min(0),
  specifications: z.record(z.any()),
  requirements: z.array(z.string()),
  deadline: z.date().min(new Date()),
});

export const VenueRequirementsSchema = z.object({
  eventDate: z.date().min(new Date()),
  startTime: z.string().regex(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/),
  endTime: z.string().regex(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/),
  attendeeCount: z.number().min(1),
  location: z.string().optional(),
  budget: z.object({
    min: z.number().min(0),
    max: z.number().min(0),
  }).optional(),
  facilities: z.array(z.string()),
  services: z.array(z.string()),
  accessibility: z.array(z.string()).optional(),
});

export const SupplierReviewSchema = z.object({
  rating: z.number().min(1).max(5),
  qualityRating: z.number().min(1).max(5),
  serviceRating: z.number().min(1).max(5),
  deliveryRating: z.number().min(1).max(5),
  priceRating: z.number().min(1).max(5),
  comment: z.string().min(10).max(1000),
  pros: z.array(z.string()).max(5),
  cons: z.array(z.string()).max(5),
  wouldRecommend: z.boolean(),
});

// 工具函数
export const calculateSupplierRating = (reviews: SupplierReview[]): number => {
  if (reviews.length === 0) return 0;
  const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
  return Math.round((totalRating / reviews.length) * 10) / 10;
};

export const isSupplierAvailable = (supplier: Supplier, requirements: SupplierRequirements): boolean => {
  if (supplier.status !== SupplierStatus.ACTIVE) return false;
  if (supplier.type !== requirements.type) return false;
  
  // 检查最小订单量
  if (requirements.quantity && requirements.quantity < supplier.minimumOrder.quantity) {
    return false;
  }
  
  // 检查交付时间
  const requiredDays = Math.ceil((requirements.deadline.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  if (requiredDays < supplier.leadTime.min) {
    return false;
  }
  
  return true;
};

export const matchSupplierCapabilities = (supplier: Supplier, requirements: SupplierRequirements): number => {
  let score = 0;
  
  // 基础匹配
  if (supplier.type === requirements.type) score += 40;
  
  // 能力匹配
  if (requirements.productType && supplier.capabilities.includes(requirements.productType)) {
    score += 30;
  }
  
  // 评分权重
  score += supplier.rating * 5;
  
  // 价格匹配
  if (requirements.budget) {
    const supplierAvgPrice = (supplier.priceRange.min + supplier.priceRange.max) / 2;
    const budgetAvg = (requirements.budget.min + requirements.budget.max) / 2;
    const priceDiff = Math.abs(supplierAvgPrice - budgetAvg) / budgetAvg;
    score += Math.max(0, 25 - priceDiff * 25);
  }
  
  return Math.min(100, score);
};