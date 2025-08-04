import { ApiClient } from '../core/client';
import {
  Order,
  PaymentResult,
  RefundResult,
  OrderShippingInfo,
  ElectronicTicket,
  OrderStats,
  CreateOrderRequest,
  PayOrderRequest,
  RefundOrderRequest,
  GetOrdersRequest,
  UpdateShippingAddressRequest,
  PaginatedResponse,
} from '@fan-creator/types';

export class OrdersService {
  constructor(private client: ApiClient) {}

  // 获取订单详情
  async getOrder(orderId: string): Promise<Order> {
    return this.client.get<Order>(`/orders/${orderId}`);
  }

  // 获取订单列表
  async getOrders(params: GetOrdersRequest): Promise<PaginatedResponse<Order>> {
    return this.client.get<PaginatedResponse<Order>>('/orders', { params });
  }

  // 创建订单
  async createOrder(data: CreateOrderRequest): Promise<Order> {
    return this.client.post<Order>('/orders', data);
  }

  // 支付订单
  async payOrder(orderId: string, data: PayOrderRequest): Promise<PaymentResult> {
    return this.client.post<PaymentResult>(`/orders/${orderId}/pay`, data);
  }

  // 申请退款
  async refundOrder(orderId: string, data: RefundOrderRequest): Promise<RefundResult> {
    return this.client.post<RefundResult>(`/orders/${orderId}/refund`, data);
  }

  // 取消订单
  async cancelOrder(orderId: string, reason?: string): Promise<Order> {
    return this.client.post<Order>(`/orders/${orderId}/cancel`, { reason });
  }

  // 确认收货
  async confirmOrder(orderId: string): Promise<Order> {
    return this.client.post<Order>(`/orders/${orderId}/confirm`);
  }

  // 获取用户订单列表
  async getUserOrders(
    userId: string,
    params?: {
      status?: string;
      orderType?: 'presale' | 'event';
      page?: number;
      limit?: number;
    }
  ): Promise<PaginatedResponse<Order>> {
    return this.client.get<PaginatedResponse<Order>>(`/users/${userId}/orders`, { params });
  }

  // 获取当前用户订单列表
  async getMyOrders(params?: {
    status?: string;
    orderType?: 'presale' | 'event';
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<Order>> {
    return this.client.get<PaginatedResponse<Order>>('/users/me/orders', { params });
  }

  // 获取项目的订单列表（创作者功能）
  async getProjectOrders(
    projectId: string,
    params?: {
      status?: string;
      page?: number;
      limit?: number;
    }
  ): Promise<PaginatedResponse<Order>> {
    return this.client.get<PaginatedResponse<Order>>(`/projects/${projectId}/orders`, { params });
  }

  // 更新配送地址
  async updateShippingAddress(orderId: string, data: UpdateShippingAddressRequest): Promise<Order> {
    return this.client.put<Order>(`/orders/${orderId}/shipping-address`, data);
  }

  // 获取物流信息
  async getShippingInfo(orderId: string): Promise<OrderShippingInfo> {
    return this.client.get<OrderShippingInfo>(`/orders/${orderId}/shipping`);
  }

  // 获取电子票
  async getElectronicTicket(orderId: string): Promise<ElectronicTicket> {
    return this.client.get<ElectronicTicket>(`/orders/${orderId}/ticket`);
  }

  // 获取用户的电子票列表
  async getElectronicTickets(params?: {
    status?: 'valid' | 'used' | 'expired';
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<ElectronicTicket>> {
    return this.client.get<PaginatedResponse<ElectronicTicket>>('/users/me/tickets', { params });
  }

  // 核销电子票（活动方功能）
  async verifyTicket(ticketCode: string): Promise<{
    ticket: ElectronicTicket;
    verified: boolean;
    message: string;
  }> {
    return this.client.post(`/tickets/${ticketCode}/verify`);
  }

  // 获取订单统计信息
  async getOrderStats(params?: {
    creatorId?: string;
    projectId?: string;
    period?: 'day' | 'week' | 'month' | 'year';
    startDate?: string;
    endDate?: string;
  }): Promise<OrderStats> {
    return this.client.get<OrderStats>('/orders/stats', { params });
  }

  // 获取支付方式列表
  async getPaymentMethods(): Promise<Array<{
    method: string;
    name: string;
    icon: string;
    enabled: boolean;
    description?: string;
  }>> {
    return this.client.get('/orders/payment-methods');
  }

  // 检查订单支付状态
  async checkPaymentStatus(orderId: string): Promise<{
    status: 'pending' | 'paid' | 'failed' | 'cancelled';
    paidAt?: string;
    failureReason?: string;
  }> {
    return this.client.get(`/orders/${orderId}/payment-status`);
  }

  // 重新支付订单
  async retryPayment(orderId: string, data: PayOrderRequest): Promise<PaymentResult> {
    return this.client.post<PaymentResult>(`/orders/${orderId}/retry-payment`, data);
  }

  // 获取退款状态
  async getRefundStatus(orderId: string): Promise<{
    status: 'none' | 'pending' | 'processing' | 'completed' | 'failed';
    refundAmount?: number;
    refundedAt?: string;
    failureReason?: string;
  }> {
    return this.client.get(`/orders/${orderId}/refund-status`);
  }

  // 获取订单发票
  async getOrderInvoice(orderId: string): Promise<{
    invoiceId: string;
    invoiceNumber: string;
    downloadUrl: string;
    issuedAt: string;
  }> {
    return this.client.get(`/orders/${orderId}/invoice`);
  }

  // 申请开具发票
  async requestInvoice(orderId: string, data: {
    type: 'personal' | 'company';
    title: string;
    taxNumber?: string;
    email: string;
    address?: string;
    phone?: string;
  }): Promise<{
    invoiceId: string;
    status: 'pending' | 'processing' | 'completed';
    estimatedTime: string;
  }> {
    return this.client.post(`/orders/${orderId}/invoice`, data);
  }

  // 评价订单
  async rateOrder(orderId: string, data: {
    rating: number;
    comment?: string;
    images?: string[];
    tags?: string[];
  }): Promise<void> {
    await this.client.post(`/orders/${orderId}/rating`, data);
  }

  // 获取订单评价
  async getOrderRating(orderId: string): Promise<{
    rating: number;
    comment?: string;
    images?: string[];
    tags?: string[];
    ratedAt: string;
  } | null> {
    try {
      return await this.client.get(`/orders/${orderId}/rating`);
    } catch (error: any) {
      if (error.status === 404) {
        return null;
      }
      throw error;
    }
  }

  // 申请售后服务
  async requestAfterSales(orderId: string, data: {
    type: 'return' | 'exchange' | 'repair';
    reason: string;
    description: string;
    images?: string[];
  }): Promise<{
    afterSalesId: string;
    status: 'pending' | 'approved' | 'rejected';
    trackingNumber?: string;
  }> {
    return this.client.post(`/orders/${orderId}/after-sales`, data);
  }

  // 获取售后服务状态
  async getAfterSalesStatus(orderId: string): Promise<{
    afterSalesId: string;
    type: 'return' | 'exchange' | 'repair';
    status: 'pending' | 'approved' | 'rejected' | 'processing' | 'completed';
    reason: string;
    createdAt: string;
    updatedAt: string;
    trackingNumber?: string;
  } | null> {
    try {
      return await this.client.get(`/orders/${orderId}/after-sales`);
    } catch (error: any) {
      if (error.status === 404) {
        return null;
      }
      throw error;
    }
  }
}