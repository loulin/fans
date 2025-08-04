import { z } from 'zod';

// 订单状态枚举
export enum OrderStatus {
  PENDING = 'pending',
  PAID = 'paid',
  CONFIRMED = 'confirmed',
  PROCESSING = 'processing',
  SHIPPED = 'shipped',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled',
  REFUNDED = 'refunded',
}

// 支付状态枚举
export enum PaymentStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  SUCCESS = 'success',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
  REFUNDED = 'refunded',
}

// 支付方式枚举
export enum PaymentMethod {
  ALIPAY = 'alipay',
  WECHAT = 'wechat',
  BANK_CARD = 'bank_card',
  BALANCE = 'balance',
}

// 履行状态枚举
export enum FulfillmentStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  PRODUCTION = 'production',
  QUALITY_CHECK = 'quality_check',
  PACKAGING = 'packaging',
  SHIPPED = 'shipped',
  DELIVERED = 'delivered',
  COMPLETED = 'completed',
}

// 基础订单接口
export interface Order {
  id: string;
  projectId: string;
  userId: string;
  orderNumber: string;
  orderType: 'presale' | 'event';
  items: OrderItem[];
  subtotal: number;
  shippingFee: number;
  discountAmount: number;
  totalAmount: number;
  currency: string;
  paymentStatus: PaymentStatus;
  paymentMethod?: PaymentMethod;
  fulfillmentStatus: FulfillmentStatus;
  status: OrderStatus;
  shippingAddress?: ShippingAddress;
  billingAddress?: BillingAddress;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
  paidAt?: Date;
  shippedAt?: Date;
  deliveredAt?: Date;
}

// 订单项
export interface OrderItem {
  id: string;
  projectId: string;
  productType?: string;
  ticketTypeId?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  specifications?: Record<string, string>; // 如：{ "尺寸": "L", "颜色": "黑色" }
  customization?: string;
}

// 配送地址
export interface ShippingAddress {
  recipientName: string;
  phone: string;
  province: string;
  city: string;
  district: string;
  address: string;
  postalCode?: string;
  isDefault: boolean;
}

// 账单地址
export interface BillingAddress {
  name: string;
  phone: string;
  email: string;
  address: string;
  taxId?: string;
}

// 支付信息
export interface PaymentInfo {
  method: PaymentMethod;
  amount: number;
  currency: string;
  returnUrl?: string;
  notifyUrl?: string;
  metadata?: Record<string, any>;
}

// 支付结果
export interface PaymentResult {
  success: boolean;
  transactionId?: string;
  paymentUrl?: string;
  qrCode?: string;
  errorCode?: string;
  errorMessage?: string;
  metadata?: Record<string, any>;
}

// 退款信息
export interface RefundInfo {
  orderId: string;
  amount: number;
  reason: string;
  refundMethod: PaymentMethod;
  processedBy?: string;
  processedAt?: Date;
}

// 退款结果
export interface RefundResult {
  success: boolean;
  refundId?: string;
  refundAmount: number;
  estimatedArrival?: Date;
  errorCode?: string;
  errorMessage?: string;
}

// 物流信息
export interface OrderShippingInfo {
  orderId: string;
  trackingNumber: string;
  carrier: string;
  shippedAt: Date;
  estimatedDelivery: Date;
  trackingUrl?: string;
  status: ShippingStatus;
  updates: ShippingUpdate[];
}

// 物流状态
export enum ShippingStatus {
  PREPARING = 'preparing',
  PICKED_UP = 'picked_up',
  IN_TRANSIT = 'in_transit',
  OUT_FOR_DELIVERY = 'out_for_delivery',
  DELIVERED = 'delivered',
  FAILED_DELIVERY = 'failed_delivery',
  RETURNED = 'returned',
}

// 物流更新
export interface ShippingUpdate {
  timestamp: Date;
  status: ShippingStatus;
  location: string;
  description: string;
}

// 电子票
export interface ElectronicTicket {
  id: string;
  orderId: string;
  orderItemId: string;
  ticketNumber: string;
  qrCode: string;
  eventId: string;
  eventTitle: string;
  eventDate: Date;
  venue: string;
  ticketType: string;
  holderName: string;
  holderPhone: string;
  seatNumber?: string;
  status: TicketStatus;
  issuedAt: Date;
  usedAt?: Date;
  validUntil: Date;
}

// 票务状态
export enum TicketStatus {
  ACTIVE = 'active',
  USED = 'used',
  EXPIRED = 'expired',
  CANCELLED = 'cancelled',
  REFUNDED = 'refunded',
}

// 订单过滤器
export interface OrderFilters {
  status?: OrderStatus[];
  paymentStatus?: PaymentStatus[];
  orderType?: ('presale' | 'event')[];
  dateRange?: {
    start: Date;
    end: Date;
  };
  amountRange?: {
    min: number;
    max: number;
  };
  creatorId?: string;
  projectId?: string;
}

// 订单统计
export interface OrderStats {
  totalOrders: number;
  totalAmount: number;
  averageOrderValue: number;
  conversionRate: number;
  refundRate: number;
  statusDistribution: Record<OrderStatus, number>;
  paymentMethodDistribution: Record<PaymentMethod, number>;
}

// Zod 验证模式
export const CreateOrderSchema = z.object({
  projectId: z.string().uuid(),
  items: z.array(z.object({
    projectId: z.string().uuid(),
    productType: z.string().optional(),
    ticketTypeId: z.string().optional(),
    quantity: z.number().min(1),
    unitPrice: z.number().min(0),
    specifications: z.record(z.string()).optional(),
    customization: z.string().optional(),
  })).min(1),
  shippingAddress: z.object({
    recipientName: z.string().min(1),
    phone: z.string().regex(/^1[3-9]\d{9}$/),
    province: z.string().min(1),
    city: z.string().min(1),
    district: z.string().min(1),
    address: z.string().min(1),
    postalCode: z.string().optional(),
  }).optional(),
  notes: z.string().max(500).optional(),
});

export const PaymentInfoSchema = z.object({
  method: z.nativeEnum(PaymentMethod),
  amount: z.number().min(0.01),
  currency: z.string().default('CNY'),
  returnUrl: z.string().url().optional(),
  notifyUrl: z.string().url().optional(),
});

export const RefundInfoSchema = z.object({
  amount: z.number().min(0.01),
  reason: z.string().min(1).max(500),
  refundMethod: z.nativeEnum(PaymentMethod),
});

export const ShippingAddressSchema = z.object({
  recipientName: z.string().min(1).max(50),
  phone: z.string().regex(/^1[3-9]\d{9}$/),
  province: z.string().min(1),
  city: z.string().min(1),
  district: z.string().min(1),
  address: z.string().min(1).max(200),
  postalCode: z.string().regex(/^\d{6}$/).optional(),
  isDefault: z.boolean().default(false),
});

// 工具函数
export const calculateOrderTotal = (items: OrderItem[], shippingFee = 0, discountAmount = 0): number => {
  const subtotal = items.reduce((sum, item) => sum + item.totalPrice, 0);
  return Math.max(0, subtotal + shippingFee - discountAmount);
};

export const canCancelOrder = (order: Order): boolean => {
  return [OrderStatus.PENDING, OrderStatus.PAID].includes(order.status) &&
         order.paymentStatus !== PaymentStatus.PROCESSING;
};

export const canRefundOrder = (order: Order): boolean => {
  return [OrderStatus.PAID, OrderStatus.CONFIRMED].includes(order.status) &&
         order.paymentStatus === PaymentStatus.SUCCESS;
};

export const isOrderCompleted = (order: Order): boolean => {
  return order.status === OrderStatus.DELIVERED ||
         (order.orderType === 'event' && order.status === OrderStatus.CONFIRMED);
};

export const generateOrderNumber = (): string => {
  const timestamp = Date.now().toString();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `FC${timestamp.slice(-8)}${random}`;
};

export const generateTicketNumber = (): string => {
  const timestamp = Date.now().toString();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `TK${timestamp.slice(-6)}${random}`;
};