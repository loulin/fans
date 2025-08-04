// Jest 测试环境设置

// 设置时区为中国标准时间
process.env.TZ = 'Asia/Shanghai';

// 设置全局测试超时时间
jest.setTimeout(10000);

// 在每个测试后清理模拟
afterEach(() => {
  jest.clearAllMocks();
});