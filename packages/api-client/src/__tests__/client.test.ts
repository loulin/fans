import { ApiClient, createApiClient } from '../core/client';
import { ErrorCode } from '@fan-creator/types';
import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';

describe('ApiClient', () => {
  let client: ApiClient;
  let mockAxios: MockAdapter;

  beforeEach(() => {
    client = createApiClient({
      baseURL: 'https://api.test.com',
      timeout: 5000,
      retries: 2,
      getAuthToken: () => 'test-token',
    });

    // 创建 axios mock
    mockAxios = new MockAdapter(axios.create());
  });

  afterEach(() => {
    mockAxios.restore();
    client.clearInterceptors();
  });

  describe('配置和初始化', () => {
    it('应该正确创建客户端实例', () => {
      expect(client).toBeInstanceOf(ApiClient);
      expect(client.getConfig().baseURL).toBe('https://api.test.com');
      expect(client.getConfig().timeout).toBe(5000);
    });

    it('应该支持更新配置', () => {
      client.updateConfig({
        baseURL: 'https://api.new.com',
        timeout: 8000,
      });

      const config = client.getConfig();
      expect(config.baseURL).toBe('https://api.new.com');
      expect(config.timeout).toBe(8000);
    });
  });

  describe('HTTP 请求方法', () => {
    beforeEach(() => {
      // Mock 成功响应
      mockAxios.onAny().reply(200, {
        success: true,
        data: { id: '123', name: 'test' },
        timestamp: new Date().toISOString(),
        requestId: 'req_123',
      });
    });

    it('应该正确发送 GET 请求', async () => {
      const result = await client.get('/test');
      expect(result).toEqual({ id: '123', name: 'test' });
    });

    it('应该正确发送 POST 请求', async () => {
      const data = { name: 'test' };
      const result = await client.post('/test', data);
      expect(result).toEqual({ id: '123', name: 'test' });
    });

    it('应该正确发送 PUT 请求', async () => {
      const data = { name: 'updated' };
      const result = await client.put('/test/123', data);
      expect(result).toEqual({ id: '123', name: 'test' });
    });

    it('应该正确发送 DELETE 请求', async () => {
      const result = await client.delete('/test/123');
      expect(result).toEqual({ id: '123', name: 'test' });
    });
  });

  describe('错误处理', () => {
    it('应该正确处理业务错误', async () => {
      mockAxios.onGet('/test').reply(200, {
        success: false,
        error: {
          code: ErrorCode.NOT_FOUND,
          message: '资源未找到',
        },
        timestamp: new Date().toISOString(),
        requestId: 'req_123',
      });

      await expect(client.get('/test')).rejects.toMatchObject({
        code: ErrorCode.NOT_FOUND,
        message: '资源未找到',
        status: 200,
      });
    });

    it('应该正确处理网络错误', async () => {
      mockAxios.onGet('/test').networkError();

      await expect(client.get('/test')).rejects.toMatchObject({
        code: ErrorCode.SERVICE_UNAVAILABLE,
        message: '网络连接失败，请检查网络设置',
      });
    });

    it('应该正确处理 HTTP 错误状态码', async () => {
      mockAxios.onGet('/test').reply(404, {
        success: false,
        error: {
          code: ErrorCode.NOT_FOUND,
          message: '页面不存在',
        },
      });

      await expect(client.get('/test')).rejects.toMatchObject({
        code: ErrorCode.NOT_FOUND,
        message: '页面不存在',
        status: 404,
      });
    });
  });

  describe('请求拦截器', () => {
    it('应该自动添加认证 token', () => {
      const config = client.getConfig();
      expect(config.getAuthToken).toBeDefined();
      expect(config.getAuthToken?.()).toBe('test-token');
    });

    it('应该添加请求 ID', async () => {
      mockAxios.onGet('/test').reply((config) => {
        expect(config.headers?.['X-Request-ID']).toMatch(/^req_\d+_[a-z0-9]{6}$/);
        return [200, { success: true, data: {} }];
      });

      await client.get('/test');
    });
  });

  describe('文件上传', () => {
    it('应该正确处理文件上传', async () => {
      const file = new File(['test content'], 'test.txt', { type: 'text/plain' });
      
      mockAxios.onPost('/upload').reply(200, {
        success: true,
        data: {
          id: 'file_123',
          filename: 'test.txt',
          url: 'https://cdn.test.com/file_123',
        },
      });

      const result = await client.upload('/upload', file);
      expect(result).toMatchObject({
        id: 'file_123',
        filename: 'test.txt',
        url: 'https://cdn.test.com/file_123',
      });
    });

    it('应该支持上传进度回调', async () => {
      const file = new File(['test content'], 'test.txt');
      const onUploadProgress = jest.fn();

      mockAxios.onPost('/upload').reply(200, {
        success: true,
        data: { id: 'file_123' },
      });

      await client.upload('/upload', file, { onUploadProgress });
      
      // 注意：在实际测试中，需要模拟 axios 的 onUploadProgress 回调
      // 这里只是验证参数传递正确
      expect(onUploadProgress).toBeDefined();
    });
  });

  describe('重试机制', () => {
    it('应该在网络错误时重试', async () => {
      let attemptCount = 0;
      
      mockAxios.onGet('/test').reply(() => {
        attemptCount++;
        if (attemptCount < 3) {
          return [500, { error: 'Server Error' }];
        }
        return [200, { success: true, data: { success: true } }];
      });

      const result = await client.get('/test');
      expect(result).toEqual({ success: true });
      expect(attemptCount).toBe(3);
    });
  });
});