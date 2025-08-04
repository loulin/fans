import { createApiClient } from '../core/client';
import { FanCreatorApiClient } from '../client';

describe('API Client Integration', () => {
  describe('ApiClient', () => {
    it('应该正确创建 API 客户端实例', () => {
      const client = createApiClient({
        baseURL: 'https://api.test.com',
        timeout: 5000,
        getAuthToken: () => 'test-token',
      });

      expect(client).toBeDefined();
      expect(client.getConfig().baseURL).toBe('https://api.test.com');
      expect(client.getConfig().timeout).toBe(5000);
    });

    it('应该支持配置更新', () => {
      const client = createApiClient({
        baseURL: 'https://api.test.com',
        timeout: 5000,
      });

      client.updateConfig({
        baseURL: 'https://api.new.com',
        timeout: 8000,
      });

      const config = client.getConfig();
      expect(config.baseURL).toBe('https://api.new.com');
      expect(config.timeout).toBe(8000);
    });
  });

  describe('FanCreatorApiClient', () => {
    it('应该正确创建完整的 API 客户端', () => {
      const client = new FanCreatorApiClient({
        baseURL: 'https://api.test.com',
        timeout: 5000,
        getAuthToken: () => 'test-token',
      });

      expect(client).toBeDefined();
      expect(client.users).toBeDefined();
      expect(client.projects).toBeDefined();
      expect(client.orders).toBeDefined();
      expect(client.suppliers).toBeDefined();
      expect(client.analytics).toBeDefined();
      expect(client.files).toBeDefined();
    });

    it('应该提供 React Query hooks 工厂函数', () => {
      const client = new FanCreatorApiClient({
        baseURL: 'https://api.test.com',
        getAuthToken: () => 'test-token',
      });

      // 只测试 getHooks 方法存在，不实际调用（因为需要 React 环境）
      expect(typeof client.getHooks).toBe('function');
    });

    it('应该支持获取底层 HTTP 客户端', () => {
      const client = new FanCreatorApiClient({
        baseURL: 'https://api.test.com',
        getAuthToken: () => 'test-token',
      });

      const httpClient = client.getHttpClient();
      expect(httpClient).toBeDefined();
      expect(httpClient.getConfig).toBeDefined();
    });
  });

  describe('服务类初始化', () => {
    let client: FanCreatorApiClient;

    beforeEach(() => {
      client = new FanCreatorApiClient({
        baseURL: 'https://api.test.com',
        getAuthToken: () => 'test-token',
      });
    });

    it('应该正确初始化用户服务', () => {
      expect(client.users).toBeDefined();
      expect(typeof client.users.getUserProfile).toBe('function');
      expect(typeof client.users.updateUserProfile).toBe('function');
      expect(typeof client.users.applyCreator).toBe('function');
    });

    it('应该正确初始化项目服务', () => {
      expect(client.projects).toBeDefined();
      expect(typeof client.projects.getProject).toBe('function');
      expect(typeof client.projects.createPresaleProject).toBe('function');
      expect(typeof client.projects.createEventProject).toBe('function');
    });

    it('应该正确初始化订单服务', () => {
      expect(client.orders).toBeDefined();
      expect(typeof client.orders.getOrder).toBe('function');
      expect(typeof client.orders.createOrder).toBe('function');
      expect(typeof client.orders.payOrder).toBe('function');
    });

    it('应该正确初始化供应商服务', () => {
      expect(client.suppliers).toBeDefined();
      expect(typeof client.suppliers.getSupplier).toBe('function');
      expect(typeof client.suppliers.getRecommendedSuppliers).toBe('function');
    });

    it('应该正确初始化分析服务', () => {
      expect(client.analytics).toBeDefined();
      expect(typeof client.analytics.getCreatorReport).toBe('function');
      expect(typeof client.analytics.getProjectAnalytics).toBe('function');
    });

    it('应该正确初始化文件服务', () => {
      expect(client.files).toBeDefined();
      expect(typeof client.files.uploadFile).toBe('function');
      expect(typeof client.files.getFile).toBe('function');
    });
  });
});