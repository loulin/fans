import { ApiClient } from '../core/client';
import {
  Supplier,
  ProductionOrder,
  VenueBooking,
  SupplierReview,
  SupplierStats,
  GetRecommendedSuppliersRequest,
  CreateProductionOrderRequest,
  CreateVenueBookingRequest,
  CreateSupplierReviewRequest,
  PaginatedResponse,
} from '@fan-creator/types';

export class SuppliersService {
  constructor(private client: ApiClient) {}

  // 获取供应商详情
  async getSupplier(supplierId: string): Promise<Supplier> {
    return this.client.get<Supplier>(`/suppliers/${supplierId}`);
  }

  // 获取供应商列表
  async getSuppliers(params?: {
    type?: 'designer' | 'manufacturer' | 'venue' | 'logistics' | 'printing';
    location?: string;
    rating?: number;
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<Supplier>> {
    return this.client.get<PaginatedResponse<Supplier>>('/suppliers', { params });
  }

  // 获取推荐供应商
  async getRecommendedSuppliers(data: GetRecommendedSuppliersRequest): Promise<Supplier[]> {
    return this.client.post<Supplier[]>('/suppliers/recommend', data);
  }

  // 获取生产订单详情
  async getProductionOrder(orderId: string): Promise<ProductionOrder> {
    return this.client.get<ProductionOrder>(`/suppliers/orders/${orderId}`);
  }

  // 获取生产订单列表
  async getProductionOrders(params?: {
    supplierId?: string;
    projectId?: string;
    status?: string;
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<ProductionOrder>> {
    return this.client.get<PaginatedResponse<ProductionOrder>>('/suppliers/orders', { params });
  }

  // 创建生产订单
  async createProductionOrder(data: CreateProductionOrderRequest): Promise<ProductionOrder> {
    return this.client.post<ProductionOrder>('/suppliers/orders', data);
  }

  // 更新生产订单状态
  async updateProductionOrderStatus(
    orderId: string,
    data: {
      status: 'pending' | 'confirmed' | 'in_production' | 'quality_check' | 'shipped' | 'completed' | 'cancelled';
      notes?: string;
      estimatedCompletion?: string;
    }
  ): Promise<ProductionOrder> {
    return this.client.put<ProductionOrder>(`/suppliers/orders/${orderId}/status`, data);
  }

  // 获取场地预订详情
  async getVenueBooking(bookingId: string): Promise<VenueBooking> {
    return this.client.get<VenueBooking>(`/suppliers/venues/bookings/${bookingId}`);
  }

  // 创建场地预订
  async createVenueBooking(data: CreateVenueBookingRequest): Promise<VenueBooking> {
    return this.client.post<VenueBooking>('/suppliers/venues/bookings', data);
  }

  // 获取场地预订列表
  async getVenueBookings(params?: {
    venueId?: string;
    eventId?: string;
    status?: string;
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<VenueBooking>> {
    return this.client.get<PaginatedResponse<VenueBooking>>('/suppliers/venues/bookings', { params });
  }

  // 取消场地预订
  async cancelVenueBooking(bookingId: string, reason: string): Promise<VenueBooking> {
    return this.client.post<VenueBooking>(`/suppliers/venues/bookings/${bookingId}/cancel`, { reason });
  }

  // 获取供应商评价列表
  async getSupplierReviews(
    supplierId: string,
    params?: {
      page?: number;
      limit?: number;
      sortBy?: 'newest' | 'oldest' | 'rating';
    }
  ): Promise<PaginatedResponse<SupplierReview>> {
    return this.client.get<PaginatedResponse<SupplierReview>>(`/suppliers/${supplierId}/reviews`, { params });
  }

  // 创建供应商评价
  async createSupplierReview(data: CreateSupplierReviewRequest): Promise<SupplierReview> {
    return this.client.post<SupplierReview>('/suppliers/reviews', data);
  }

  // 获取供应商统计信息
  async getSupplierStats(supplierId: string): Promise<SupplierStats> {
    return this.client.get<SupplierStats>(`/suppliers/${supplierId}/stats`);
  }

  // 搜索供应商
  async searchSuppliers(params: {
    query?: string;
    type?: 'designer' | 'manufacturer' | 'venue' | 'logistics' | 'printing';
    location?: string;
    capabilities?: string[];
    minRating?: number;
    maxPrice?: number;
    sortBy?: 'rating' | 'price' | 'distance' | 'reviews';
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<Supplier>> {
    return this.client.get<PaginatedResponse<Supplier>>('/suppliers/search', { params });
  }

  // 获取供应商服务类型
  async getSupplierTypes(): Promise<Array<{
    type: string;
    name: string;
    description: string;
    capabilities: string[];
  }>> {
    return this.client.get('/suppliers/types');
  }

  // 获取供应商能力列表
  async getSupplierCapabilities(type: string): Promise<Array<{
    capability: string;
    name: string;
    description: string;
  }>> {
    return this.client.get(`/suppliers/types/${type}/capabilities`);
  }

  // 申请成为供应商
  async applySupplier(data: {
    type: 'designer' | 'manufacturer' | 'venue' | 'logistics' | 'printing';
    companyName: string;
    contactPerson: string;
    phone: string;
    email: string;
    address: string;
    businessLicense: string; // 文件ID
    capabilities: string[];
    portfolio: string[]; // 文件ID数组
    description: string;
    certifications?: string[]; // 文件ID数组
  }): Promise<{
    applicationId: string;
    status: 'pending' | 'approved' | 'rejected';
  }> {
    return this.client.post('/suppliers/apply', data);
  }

  // 获取供应商申请状态
  async getSupplierApplicationStatus(): Promise<{
    applicationId: string;
    status: 'pending' | 'approved' | 'rejected';
    submittedAt: string;
    reviewedAt?: string;
    feedback?: string;
  } | null> {
    try {
      return await this.client.get('/suppliers/applications/me');
    } catch (error: any) {
      if (error.status === 404) {
        return null;
      }
      throw error;
    }
  }

  // 获取合作的供应商列表（创作者功能）
  async getMySuppliers(params?: {
    type?: string;
    status?: 'active' | 'inactive';
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<Supplier & { cooperationCount: number; lastCooperation: string }>> {
    return this.client.get('/suppliers/my-suppliers', { params });
  }

  // 添加供应商到合作列表
  async addSupplierToFavorites(supplierId: string): Promise<void> {
    await this.client.post(`/suppliers/${supplierId}/favorite`);
  }

  // 从合作列表移除供应商
  async removeSupplierFromFavorites(supplierId: string): Promise<void> {
    await this.client.delete(`/suppliers/${supplierId}/favorite`);
  }

  // 获取供应商报价
  async getSupplierQuote(data: {
    supplierId: string;
    projectType: string;
    quantity: number;
    specifications: Record<string, any>;
    deadline: string;
    requirements?: string[];
  }): Promise<{
    quoteId: string;
    unitPrice: number;
    totalPrice: number;
    estimatedDays: number;
    validUntil: string;
    notes?: string;
  }> {
    return this.client.post('/suppliers/quotes', data);
  }

  // 接受供应商报价
  async acceptSupplierQuote(quoteId: string): Promise<ProductionOrder> {
    return this.client.post<ProductionOrder>(`/suppliers/quotes/${quoteId}/accept`);
  }

  // 拒绝供应商报价
  async rejectSupplierQuote(quoteId: string, reason?: string): Promise<void> {
    await this.client.post(`/suppliers/quotes/${quoteId}/reject`, { reason });
  }

  // 获取供应商可用时间
  async getSupplierAvailability(
    supplierId: string,
    params: {
      startDate: string;
      endDate: string;
      serviceType?: string;
    }
  ): Promise<Array<{
    date: string;
    available: boolean;
    capacity?: number;
    bookedCapacity?: number;
  }>> {
    return this.client.get(`/suppliers/${supplierId}/availability`, { params });
  }
}