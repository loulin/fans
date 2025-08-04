import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { OrdersService } from '../services/orders';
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

export const useOrdersHooks = (ordersService: OrdersService) => {
  const queryClient = useQueryClient();

  // 查询 hooks
  const useOrder = (orderId: string, enabled = true) => {
    return useQuery({
      queryKey: ['orders', orderId],
      queryFn: () => ordersService.getOrder(orderId),
      enabled: enabled && !!orderId,
      staleTime: 1 * 60 * 1000, // 1分钟
    });
  };

  const useOrders = (params: GetOrdersRequest) => {
    return useQuery({
      queryKey: ['orders', 'list', params],
      queryFn: () => ordersService.getOrders(params),
      staleTime: 30 * 1000, // 30秒
    });
  };

  const useUserOrders = (
    userId: string,
    params?: {
      status?: string;
      orderType?: 'presale' | 'event';
      page?: number;
      limit?: number;
    },
    enabled = true
  ) => {
    return useQuery({
      queryKey: ['users', userId, 'orders', params],
      queryFn: () => ordersService.getUserOrders(userId, params),
      enabled: enabled && !!userId,
      staleTime: 1 * 60 * 1000,
    });
  };

  const useMyOrders = (params?: {
    status?: string;
    orderType?: 'presale' | 'event';
    page?: number;
    limit?: number;
  }) => {
    return useQuery({
      queryKey: ['users', 'me', 'orders', params],
      queryFn: () => ordersService.getMyOrders(params),
      staleTime: 1 * 60 * 1000,
    });
  };

  const useProjectOrders = (
    projectId: string,
    params?: {
      status?: string;
      page?: number;
      limit?: number;
    },
    enabled = true
  ) => {
    return useQuery({
      queryKey: ['projects', projectId, 'orders', params],
      queryFn: () => ordersService.getProjectOrders(projectId, params),
      enabled: enabled && !!projectId,
      staleTime: 1 * 60 * 1000,
    });
  };

  const useShippingInfo = (orderId: string, enabled = true) => {
    return useQuery({
      queryKey: ['orders', orderId, 'shipping'],
      queryFn: () => ordersService.getShippingInfo(orderId),
      enabled: enabled && !!orderId,
      staleTime: 5 * 60 * 1000, // 5分钟
    });
  };

  const useElectronicTicket = (orderId: string, enabled = true) => {
    return useQuery({
      queryKey: ['orders', orderId, 'ticket'],
      queryFn: () => ordersService.getElectronicTicket(orderId),
      enabled: enabled && !!orderId,
      staleTime: 10 * 60 * 1000, // 10分钟
    });
  };

  const useElectronicTickets = (params?: {
    status?: 'valid' | 'used' | 'expired';
    page?: number;
    limit?: number;
  }) => {
    return useQuery({
      queryKey: ['users', 'me', 'tickets', params],
      queryFn: () => ordersService.getElectronicTickets(params),
      staleTime: 2 * 60 * 1000,
    });
  };

  const useOrderStats = (params?: {
    creatorId?: string;
    projectId?: string;
    period?: 'day' | 'week' | 'month' | 'year';
    startDate?: string;
    endDate?: string;
  }) => {
    return useQuery({
      queryKey: ['orders', 'stats', params],
      queryFn: () => ordersService.getOrderStats(params),
      staleTime: 5 * 60 * 1000,
    });
  };

  const usePaymentMethods = () => {
    return useQuery({
      queryKey: ['orders', 'payment-methods'],
      queryFn: () => ordersService.getPaymentMethods(),
      staleTime: 30 * 60 * 1000, // 30分钟
    });
  };

  const usePaymentStatus = (orderId: string, enabled = true) => {
    return useQuery({
      queryKey: ['orders', orderId, 'payment-status'],
      queryFn: () => ordersService.checkPaymentStatus(orderId),
      enabled: enabled && !!orderId,
      staleTime: 10 * 1000, // 10秒
      refetchInterval: (data) => {
        // 如果支付状态是pending，每5秒刷新一次
        return data && 'status' in data && data.status === 'pending' ? 5 * 1000 : false;
      },
    });
  };

  const useRefundStatus = (orderId: string, enabled = true) => {
    return useQuery({
      queryKey: ['orders', orderId, 'refund-status'],
      queryFn: () => ordersService.getRefundStatus(orderId),
      enabled: enabled && !!orderId,
      staleTime: 1 * 60 * 1000,
    });
  };

  const useOrderInvoice = (orderId: string, enabled = true) => {
    return useQuery({
      queryKey: ['orders', orderId, 'invoice'],
      queryFn: () => ordersService.getOrderInvoice(orderId),
      enabled: enabled && !!orderId,
      staleTime: 10 * 60 * 1000,
    });
  };

  const useOrderRating = (orderId: string, enabled = true) => {
    return useQuery({
      queryKey: ['orders', orderId, 'rating'],
      queryFn: () => ordersService.getOrderRating(orderId),
      enabled: enabled && !!orderId,
      staleTime: 5 * 60 * 1000,
    });
  };

  const useAfterSalesStatus = (orderId: string, enabled = true) => {
    return useQuery({
      queryKey: ['orders', orderId, 'after-sales'],
      queryFn: () => ordersService.getAfterSalesStatus(orderId),
      enabled: enabled && !!orderId,
      staleTime: 2 * 60 * 1000,
    });
  };

  // 变更 hooks
  const useCreateOrder = () => {
    return useMutation({
      mutationFn: (data: CreateOrderRequest) => ordersService.createOrder(data),
      onSuccess: (data) => {
        // 使订单列表失效
        queryClient.invalidateQueries({ queryKey: ['orders', 'list'] });
        queryClient.invalidateQueries({ queryKey: ['users', 'me', 'orders'] });
        queryClient.invalidateQueries({ queryKey: ['projects', data.projectId, 'orders'] });
        // 更新项目进度
        queryClient.invalidateQueries({ queryKey: ['projects', data.projectId, 'progress'] });
      },
    });
  };

  const usePayOrder = () => {
    return useMutation({
      mutationFn: ({ orderId, data }: { orderId: string; data: PayOrderRequest }) =>
        ordersService.payOrder(orderId, data),
      onSuccess: (data, variables) => {
        // 使订单相关查询失效
        queryClient.invalidateQueries({ queryKey: ['orders', variables.orderId] });
        queryClient.invalidateQueries({ queryKey: ['orders', variables.orderId, 'payment-status'] });
        queryClient.invalidateQueries({ queryKey: ['orders', 'list'] });
      },
    });
  };

  const useRefundOrder = () => {
    return useMutation({
      mutationFn: ({ orderId, data }: { orderId: string; data: RefundOrderRequest }) =>
        ordersService.refundOrder(orderId, data),
      onSuccess: (data, variables) => {
        queryClient.invalidateQueries({ queryKey: ['orders', variables.orderId] });
        queryClient.invalidateQueries({ queryKey: ['orders', variables.orderId, 'refund-status'] });
        queryClient.invalidateQueries({ queryKey: ['orders', 'list'] });
      },
    });
  };

  const useCancelOrder = () => {
    return useMutation({
      mutationFn: ({ orderId, reason }: { orderId: string; reason?: string }) =>
        ordersService.cancelOrder(orderId, reason),
      onSuccess: (data, variables) => {
        queryClient.setQueryData(['orders', variables.orderId], data);
        queryClient.invalidateQueries({ queryKey: ['orders', 'list'] });
      },
    });
  };

  const useConfirmOrder = () => {
    return useMutation({
      mutationFn: (orderId: string) => ordersService.confirmOrder(orderId),
      onSuccess: (data, orderId) => {
        queryClient.setQueryData(['orders', orderId], data);
        queryClient.invalidateQueries({ queryKey: ['orders', 'list'] });
      },
    });
  };

  const useUpdateShippingAddress = () => {
    return useMutation({
      mutationFn: ({ orderId, data }: { orderId: string; data: UpdateShippingAddressRequest }) =>
        ordersService.updateShippingAddress(orderId, data),
      onSuccess: (data, variables) => {
        queryClient.setQueryData(['orders', variables.orderId], data);
      },
    });
  };

  const useVerifyTicket = () => {
    return useMutation({
      mutationFn: (ticketCode: string) => ordersService.verifyTicket(ticketCode),
      onSuccess: (data) => {
        // 使电子票列表失效
        queryClient.invalidateQueries({ queryKey: ['users', 'me', 'tickets'] });
        // 更新特定订单的电子票状态
        if (data.ticket.orderId) {
          queryClient.invalidateQueries({ queryKey: ['orders', data.ticket.orderId, 'ticket'] });
        }
      },
    });
  };

  const useRetryPayment = () => {
    return useMutation({
      mutationFn: ({ orderId, data }: { orderId: string; data: PayOrderRequest }) =>
        ordersService.retryPayment(orderId, data),
      onSuccess: (data, variables) => {
        queryClient.invalidateQueries({ queryKey: ['orders', variables.orderId] });
        queryClient.invalidateQueries({ queryKey: ['orders', variables.orderId, 'payment-status'] });
      },
    });
  };

  const useRequestInvoice = () => {
    return useMutation({
      mutationFn: ({
        orderId,
        data,
      }: {
        orderId: string;
        data: {
          type: 'personal' | 'company';
          title: string;
          taxNumber?: string;
          email: string;
          address?: string;
          phone?: string;
        };
      }) => ordersService.requestInvoice(orderId, data),
      onSuccess: (data, variables) => {
        queryClient.invalidateQueries({ queryKey: ['orders', variables.orderId, 'invoice'] });
      },
    });
  };

  const useRateOrder = () => {
    return useMutation({
      mutationFn: ({
        orderId,
        data,
      }: {
        orderId: string;
        data: {
          rating: number;
          comment?: string;
          images?: string[];
          tags?: string[];
        };
      }) => ordersService.rateOrder(orderId, data),
      onSuccess: (data, variables) => {
        queryClient.invalidateQueries({ queryKey: ['orders', variables.orderId, 'rating'] });
      },
    });
  };

  const useRequestAfterSales = () => {
    return useMutation({
      mutationFn: ({
        orderId,
        data,
      }: {
        orderId: string;
        data: {
          type: 'return' | 'exchange' | 'repair';
          reason: string;
          description: string;
          images?: string[];
        };
      }) => ordersService.requestAfterSales(orderId, data),
      onSuccess: (data, variables) => {
        queryClient.invalidateQueries({ queryKey: ['orders', variables.orderId, 'after-sales'] });
      },
    });
  };

  return {
    // 查询 hooks
    useOrder,
    useOrders,
    useUserOrders,
    useMyOrders,
    useProjectOrders,
    useShippingInfo,
    useElectronicTicket,
    useElectronicTickets,
    useOrderStats,
    usePaymentMethods,
    usePaymentStatus,
    useRefundStatus,
    useOrderInvoice,
    useOrderRating,
    useAfterSalesStatus,

    // 变更 hooks
    useCreateOrder,
    usePayOrder,
    useRefundOrder,
    useCancelOrder,
    useConfirmOrder,
    useUpdateShippingAddress,
    useVerifyTicket,
    useRetryPayment,
    useRequestInvoice,
    useRateOrder,
    useRequestAfterSales,
  };
};