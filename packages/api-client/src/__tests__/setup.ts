// Test setup file

// Mock axios
jest.mock('axios', () => ({
  create: jest.fn(() => ({
    request: jest.fn(),
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    patch: jest.fn(),
    delete: jest.fn(),
    interceptors: {
      request: {
        use: jest.fn(),
        clear: jest.fn(),
      },
      response: {
        use: jest.fn(),
        clear: jest.fn(),
      },
    },
    defaults: {
      baseURL: '',
      timeout: 10000,
    },
  })),
  isAxiosError: jest.fn(),
}));

// Mock axios-retry
jest.mock('axios-retry', () => ({
  __esModule: true,
  default: jest.fn(),
  isNetworkOrIdempotentRequestError: jest.fn(),
}));

// 全局测试配置
global.console = {
  ...console,
  // 在测试中静默某些日志
  warn: jest.fn(),
  error: jest.fn(),
};

// 设置测试环境变量
process.env.NODE_ENV = 'test';