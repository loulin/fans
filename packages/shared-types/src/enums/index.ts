export enum UserRole {
  ADMIN = 'admin',
  CREATOR = 'creator',
  FAN = 'fan',
}

export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
  PENDING_VERIFICATION = 'pending_verification',
}

export enum ProjectStatus {
  DRAFT = 'draft',
  ACTIVE = 'active',
  FUNDED = 'funded',
  FULFILLED = 'fulfilled',
  CANCELLED = 'cancelled',
}

export enum ProjectType {
  PRODUCT = 'product',
  EVENT = 'event',
}

export enum OrderStatus {
  PENDING = 'pending',
  PAID = 'paid',
  SHIPPED = 'shipped',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled',
  REFUNDED = 'refunded',
}

export enum PaymentStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
  REFUNDED = 'refunded',
}

export enum PaymentMethod {
  ALIPAY = 'alipay',
  WECHAT_PAY = 'wechat_pay',
  CREDIT_CARD = 'credit_card',
  BANK_TRANSFER = 'bank_transfer',
}
