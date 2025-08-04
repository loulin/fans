import { z } from 'zod';
import { MediaFile } from './user';

// 项目类型枚举
export enum ProjectType {
  PRESALE = 'presale',
  EVENT = 'event',
}

// 项目状态枚举
export enum ProjectStatus {
  DRAFT = 'draft',
  PUBLISHED = 'published',
  ACTIVE = 'active',
  SUCCESS = 'success',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
}

// 商品类型枚举
export enum ProductType {
  TSHIRT = 'tshirt',
  HOODIE = 'hoodie',
  SWEATSHIRT = 'sweatshirt',
  BADGE = 'badge',
  STICKER = 'sticker',
  POSTER = 'poster',
  PHOTOCARD = 'photocard',
  KEYCHAIN = 'keychain',
  TOTEBAG = 'totebag',
  CUSTOM = 'custom',
}

// 基础项目接口
export interface Project {
  id: string;
  creatorId: string;
  projectType: ProjectType;
  title: string;
  description: string;
  coverImage?: string;
  images: MediaFile[];
  targetAmount?: number;
  targetQuantity?: number;
  unitPrice: number;
  currentAmount: number;
  currentQuantity: number;
  deadline: Date;
  status: ProjectStatus;
  metadata: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

// 预售项目
export interface PresaleProject extends Project {
  projectType: ProjectType.PRESALE;
  productType: ProductType;
  designFiles: MediaFile[];
  specifications: ProductSpecification[];
  targetQuantity: number;
  minOrderQuantity: number;
  maxOrderQuantity: number;
  estimatedDelivery: Date;
  shippingInfo: ShippingInfo;
}

// 商品规格
export interface ProductSpecification {
  name: string; // 如：尺寸、颜色
  options: string[]; // 如：['S', 'M', 'L', 'XL']
  required: boolean;
}

// 配送信息
export interface ShippingInfo {
  freeShippingThreshold?: number;
  shippingFee: number;
  supportedRegions: string[];
  estimatedDays: number;
}

// 活动项目
export interface EventProject extends Project {
  projectType: ProjectType.EVENT;
  eventDate: Date;
  venue: VenueInfo;
  maxAttendees: number;
  currentAttendees: number;
  ticketTypes: TicketType[];
  eventDetails: EventDetails;
}

// 场地信息
export interface VenueInfo {
  name: string;
  address: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
  capacity: number;
  facilities: string[];
  contactInfo?: {
    phone: string;
    email: string;
  };
}

// 票务类型
export interface TicketType {
  id: string;
  name: string;
  price: number;
  quantity: number;
  soldQuantity: number;
  description?: string;
  benefits: string[];
}

// 活动详情
export interface EventDetails {
  agenda: EventAgenda[];
  requirements: string[];
  notes: string[];
  cancellationPolicy: string;
}

// 活动议程
export interface EventAgenda {
  time: string;
  title: string;
  description: string;
  duration: number; // 分钟
}

// 项目详情（包含创作者信息）
export interface ProjectDetails extends Project {
  creator: {
    id: string;
    displayName: string;
    avatar?: string;
    verificationStatus: string;
    rating?: number;
  };
  supporters?: ProjectSupporter[];
  updates?: ProjectUpdate[];
  comments?: ProjectComment[];
}

// 项目支持者
export interface ProjectSupporter {
  userId: string;
  displayName: string;
  avatar?: string;
  supportAmount: number;
  supportedAt: Date;
  isAnonymous: boolean;
  message?: string;
}

// 项目更新
export interface ProjectUpdate {
  id: string;
  title: string;
  content: string;
  images?: MediaFile[];
  publishedAt: Date;
}

// 项目评论
export interface ProjectComment {
  id: string;
  userId: string;
  userDisplayName: string;
  userAvatar?: string;
  content: string;
  rating?: number;
  createdAt: Date;
  replies?: ProjectComment[];
}

// 定价建议
export interface PricingSuggestion {
  suggestedPrice: number;
  priceRange: {
    min: number;
    max: number;
  };
  reasoning: string[];
  marketData: {
    averagePrice: number;
    competitorPrices: number[];
    demandLevel: 'low' | 'medium' | 'high';
  };
}

// 项目统计
export interface ProjectStats {
  totalViews: number;
  totalLikes: number;
  totalShares: number;
  conversionRate: number;
  averageOrderValue: number;
  topSupporterRegions: string[];
}

// Zod 验证模式
export const CreatePresaleProjectSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().min(10).max(2000),
  productType: z.nativeEnum(ProductType),
  targetQuantity: z.number().min(1).max(10000),
  unitPrice: z.number().min(0.01).max(99999.99),
  deadline: z.date().min(new Date()),
  specifications: z.array(z.object({
    name: z.string().min(1),
    options: z.array(z.string()).min(1),
    required: z.boolean(),
  })),
  minOrderQuantity: z.number().min(1).default(1),
  maxOrderQuantity: z.number().min(1).default(999),
  estimatedDelivery: z.date(),
  shippingInfo: z.object({
    freeShippingThreshold: z.number().optional(),
    shippingFee: z.number().min(0),
    supportedRegions: z.array(z.string()).min(1),
    estimatedDays: z.number().min(1).max(365),
  }),
});

export const CreateEventProjectSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().min(10).max(2000),
  eventDate: z.date().min(new Date()),
  venue: z.object({
    name: z.string().min(1),
    address: z.string().min(1),
    capacity: z.number().min(1),
    facilities: z.array(z.string()),
  }),
  maxAttendees: z.number().min(1),
  ticketTypes: z.array(z.object({
    name: z.string().min(1),
    price: z.number().min(0),
    quantity: z.number().min(1),
    description: z.string().optional(),
    benefits: z.array(z.string()),
  })).min(1),
  eventDetails: z.object({
    agenda: z.array(z.object({
      time: z.string(),
      title: z.string(),
      description: z.string(),
      duration: z.number().min(1),
    })),
    requirements: z.array(z.string()),
    notes: z.array(z.string()),
    cancellationPolicy: z.string(),
  }),
});

export const ProjectUpdateSchema = z.object({
  title: z.string().min(1).max(200),
  content: z.string().min(1).max(5000),
});

export const ProjectCommentSchema = z.object({
  content: z.string().min(1).max(1000),
  rating: z.number().min(1).max(5).optional(),
});

// 类型守卫
export const isPresaleProject = (project: Project): project is PresaleProject => {
  return project.projectType === ProjectType.PRESALE;
};

export const isEventProject = (project: Project): project is EventProject => {
  return project.projectType === ProjectType.EVENT;
};

// 工具函数
export const calculateProjectProgress = (project: Project): number => {
  if (project.targetQuantity) {
    return Math.min((project.currentQuantity / project.targetQuantity) * 100, 100);
  }
  if (project.targetAmount) {
    return Math.min((project.currentAmount / project.targetAmount) * 100, 100);
  }
  return 0;
};

export const isProjectActive = (project: Project): boolean => {
  return project.status === ProjectStatus.ACTIVE && new Date() < project.deadline;
};

export const getProjectTimeRemaining = (project: Project): number => {
  return Math.max(0, project.deadline.getTime() - Date.now());
};