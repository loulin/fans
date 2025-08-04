// 核心客户端
export { ApiClient, createApiClient } from './core/client';
export type { ApiClientConfig, ApiError } from './core/client';

// 服务类
export { UsersService } from './services/users';
export { ProjectsService } from './services/projects';
export { OrdersService } from './services/orders';
export { SuppliersService } from './services/suppliers';
export { AnalyticsService } from './services/analytics';
export { FilesService } from './services/files';

// React Query Hooks
export { useUsersHooks } from './hooks/useUsers';
export { useProjectsHooks } from './hooks/useProjects';
export { useOrdersHooks } from './hooks/useOrders';

// 主要的 API 客户端实例和 hooks 提供者
export { FanCreatorApiClient, useFanCreatorApi } from './client';
export { FanCreatorApiProvider, useFanCreatorApiContext } from './provider';

// 类型重新导出（从 @fan-creator/types）
export type {
  // API 通用类型
  ApiResponse,
  ApiSuccessResponse,
  ApiErrorResponse,
  PaginatedResponse,
  
  // 用户相关类型
  UserProfile,
  Creator,
  Fan,
  CreatorApplication,
  CreateCreatorApplicationRequest,
  UpdateUserProfileRequest,
  
  // 项目相关类型
  Project,
  PresaleProject,
  EventProject,
  ProjectDetails,
  ProjectUpdate,
  ProjectComment,
  CreatePresaleProjectRequest,
  CreateEventProjectRequest,
  
  // 订单相关类型
  Order,
  PaymentResult,
  RefundResult,
  CreateOrderRequest,
  PayOrderRequest,
  RefundOrderRequest,
  
  // 供应商相关类型
  Supplier,
  ProductionOrder,
  VenueBooking,
  
  // 文件相关类型
  FileUploadResponse,
} from '@fan-creator/types';