import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useUsersHooks } from '../../hooks/useUsers';
import { UsersService } from '../../services/users';
import { UserProfile } from '@fan-creator/types';
import React from 'react';

// Mock UsersService
const mockUsersService = {
  getUserProfile: jest.fn(),
  updateUserProfile: jest.fn(),
  getCreator: jest.fn(),
  followCreator: jest.fn(),
  unfollowCreator: jest.fn(),
  isFollowingCreator: jest.fn(),
  applyCreator: jest.fn(),
} as unknown as UsersService;

// 创建测试用的 QueryClient
const createTestQueryClient = () => new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});

// 测试包装器
const createWrapper = (queryClient: QueryClient) => {
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
};

describe('useUsersHooks', () => {
  let queryClient: QueryClient;
  let hooks: ReturnType<typeof useUsersHooks>;

  beforeEach(() => {
    queryClient = createTestQueryClient();
    hooks = useUsersHooks(mockUsersService);
    jest.clearAllMocks();
  });

  describe('useUserProfile', () => {
    it('应该正确获取用户资料', async () => {
      const mockProfile: UserProfile = {
        id: 'user_123',
        email: 'test@example.com',
        displayName: '测试用户',
        userType: 'creator',
        status: 'active',
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-01T00:00:00Z',
      };

      (mockUsersService.getUserProfile as jest.Mock).mockResolvedValue(mockProfile);

      const { result } = renderHook(
        () => hooks.useUserProfile('user_123'),
        { wrapper: createWrapper(queryClient) }
      );

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toEqual(mockProfile);
      expect(mockUsersService.getUserProfile).toHaveBeenCalledWith('user_123');
    });

    it('应该在 userId 为空时禁用查询', () => {
      const { result } = renderHook(
        () => hooks.useUserProfile(''),
        { wrapper: createWrapper(queryClient) }
      );

      expect(result.current.isLoading).toBe(false);
      expect(result.current.fetchStatus).toBe('idle');
      expect(mockUsersService.getUserProfile).not.toHaveBeenCalled();
    });

    it('应该正确处理错误', async () => {
      const error = new Error('User not found');
      (mockUsersService.getUserProfile as jest.Mock).mockRejectedValue(error);

      const { result } = renderHook(
        () => hooks.useUserProfile('user_123'),
        { wrapper: createWrapper(queryClient) }
      );

      await waitFor(() => {
        expect(result.current.isError).toBe(true);
      });

      expect(result.current.error).toEqual(error);
    });
  });

  describe('useUpdateUserProfile', () => {
    it('应该正确更新用户资料', async () => {
      const updateData = {
        displayName: '新用户名',
        bio: '新简介',
      };

      const mockUpdatedProfile: UserProfile = {
        id: 'user_123',
        email: 'test@example.com',
        displayName: '新用户名',
        bio: '新简介',
        userType: 'creator',
        status: 'active',
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-02T00:00:00Z',
      };

      (mockUsersService.updateUserProfile as jest.Mock).mockResolvedValue(mockUpdatedProfile);

      const { result } = renderHook(
        () => hooks.useUpdateUserProfile(),
        { wrapper: createWrapper(queryClient) }
      );

      result.current.mutate({
        userId: 'user_123',
        data: updateData,
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toEqual(mockUpdatedProfile);
      expect(mockUsersService.updateUserProfile).toHaveBeenCalledWith('user_123', updateData);
    });

    it('应该在成功后更新缓存', async () => {
      const updateData = { displayName: '新用户名' };
      const mockUpdatedProfile: UserProfile = {
        id: 'user_123',
        email: 'test@example.com',
        displayName: '新用户名',
        userType: 'creator',
        status: 'active',
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-02T00:00:00Z',
      };

      (mockUsersService.updateUserProfile as jest.Mock).mockResolvedValue(mockUpdatedProfile);

      const { result } = renderHook(
        () => hooks.useUpdateUserProfile(),
        { wrapper: createWrapper(queryClient) }
      );

      result.current.mutate({
        userId: 'user_123',
        data: updateData,
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      // 验证缓存是否被更新
      const cachedData = queryClient.getQueryData(['users', 'profile', 'user_123']);
      expect(cachedData).toEqual(mockUpdatedProfile);
    });
  });

  describe('useFollowCreator', () => {
    it('应该正确关注创作者', async () => {
      (mockUsersService.followCreator as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(
        () => hooks.useFollowCreator(),
        { wrapper: createWrapper(queryClient) }
      );

      result.current.mutate('creator_123');

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(mockUsersService.followCreator).toHaveBeenCalledWith('creator_123');
    });

    it('应该在成功后更新关注状态缓存', async () => {
      (mockUsersService.followCreator as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(
        () => hooks.useFollowCreator(),
        { wrapper: createWrapper(queryClient) }
      );

      result.current.mutate('creator_123');

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      // 验证关注状态缓存是否被更新
      const followStatus = queryClient.getQueryData(['creators', 'creator_123', 'follow-status']);
      expect(followStatus).toBe(true);
    });
  });

  describe('useUnfollowCreator', () => {
    it('应该正确取消关注创作者', async () => {
      (mockUsersService.unfollowCreator as jest.Mock).mockResolvedValue(undefined);

      const { result } = renderHook(
        () => hooks.useUnfollowCreator(),
        { wrapper: createWrapper(queryClient) }
      );

      result.current.mutate('creator_123');

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(mockUsersService.unfollowCreator).toHaveBeenCalledWith('creator_123');

      // 验证关注状态缓存是否被更新
      const followStatus = queryClient.getQueryData(['creators', 'creator_123', 'follow-status']);
      expect(followStatus).toBe(false);
    });
  });

  describe('useIsFollowingCreator', () => {
    it('应该正确检查关注状态', async () => {
      (mockUsersService.isFollowingCreator as jest.Mock).mockResolvedValue(true);

      const { result } = renderHook(
        () => hooks.useIsFollowingCreator('creator_123'),
        { wrapper: createWrapper(queryClient) }
      );

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toBe(true);
      expect(mockUsersService.isFollowingCreator).toHaveBeenCalledWith('creator_123');
    });
  });

  describe('useApplyCreator', () => {
    it('应该正确提交创作者申请', async () => {
      const applicationData = {
        personalInfo: {
          realName: '张三',
          idNumber: '123456789012345678',
          phone: '13800138000',
          address: '北京市朝阳区',
        },
        fanbaseSize: 5000,
        creationFields: ['插画'],
        socialLinks: [],
        applicationReason: '申请理由',
        portfolios: [],
      };

      const mockApplication = {
        id: 'app_123',
        userId: 'user_123',
        status: 'pending',
        ...applicationData,
        submittedAt: '2024-01-01T00:00:00Z',
      };

      (mockUsersService.applyCreator as jest.Mock).mockResolvedValue(mockApplication);

      const { result } = renderHook(
        () => hooks.useApplyCreator(),
        { wrapper: createWrapper(queryClient) }
      );

      result.current.mutate(applicationData);

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data).toEqual(mockApplication);
      expect(mockUsersService.applyCreator).toHaveBeenCalledWith(applicationData);
    });
  });
});