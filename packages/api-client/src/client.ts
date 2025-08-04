import { ApiClient, ApiClientConfig } from './core/client';
import { UsersService } from './services/users';
import { ProjectsService } from './services/projects';
import { OrdersService } from './services/orders';
import { SuppliersService } from './services/suppliers';
import { AnalyticsService } from './services/analytics';
import { FilesService } from './services/files';
import { useUsersHooks } from './hooks/useUsers';
import { useProjectsHooks } from './hooks/useProjects';
import { useOrdersHooks } from './hooks/useOrders';

/**
 * 粉丝创作者平台 API 客户端
 * 整合所有服务和 React Query hooks
 */
export class FanCreatorApiClient {
  private client: ApiClient;
  
  // 服务实例
  public users: UsersService;
  public projects: ProjectsService;
  public orders: OrdersService;
  public suppliers: SuppliersService;
  public analytics: AnalyticsService;
  public files: FilesService;

  constructor(config: ApiClientConfig) {
    this.client = new ApiClient(config);
    
    // 初始化所有服务
    this.users = new UsersService(this.client);
    this.projects = new ProjectsService(this.client);
    this.orders = new OrdersService(this.client);
    this.suppliers = new SuppliersService(this.client);
    this.analytics = new AnalyticsService(this.client);
    this.files = new FilesService(this.client);
  }

  /**
   * 获取 React Query hooks
   * 这些 hooks 需要在 React 组件中使用
   */
  getHooks() {
    return {
      users: useUsersHooks(this.users),
      projects: useProjectsHooks(this.projects),
      orders: useOrdersHooks(this.orders),
    };
  }

  /**
   * 更新客户端配置
   */
  updateConfig(newConfig: Partial<ApiClientConfig>) {
    this.client.updateConfig(newConfig);
  }

  /**
   * 获取当前配置
   */
  getConfig() {
    return this.client.getConfig();
  }

  /**
   * 获取底层 HTTP 客户端（用于高级用法）
   */
  getHttpClient() {
    return this.client;
  }
}

/**
 * 创建 API 客户端实例的工厂函数
 */
export const createFanCreatorApiClient = (config: ApiClientConfig): FanCreatorApiClient => {
  return new FanCreatorApiClient(config);
};

// 全局客户端实例（可选）
let globalApiClient: FanCreatorApiClient | null = null;

/**
 * 设置全局 API 客户端实例
 */
export const setGlobalApiClient = (client: FanCreatorApiClient) => {
  globalApiClient = client;
};

/**
 * 获取全局 API 客户端实例
 * 如果没有设置全局实例，会抛出错误
 */
export const getGlobalApiClient = (): FanCreatorApiClient => {
  if (!globalApiClient) {
    throw new Error(
      'Global API client not initialized. Please call setGlobalApiClient() or use FanCreatorApiProvider.'
    );
  }
  return globalApiClient;
};

/**
 * React Hook 用于获取 API 客户端实例
 * 优先使用 Context 中的实例，否则使用全局实例
 */
export const useFanCreatorApi = (): FanCreatorApiClient => {
  // 这里会在 provider.tsx 中被重写以支持 Context
  return getGlobalApiClient();
};