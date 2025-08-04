import { UsersService } from '../../services/users';
import { ApiClient } from '../../core/client';
import { UserProfile, Creator, CreatorApplication } from '@fan-creator/types';

// Mock ApiClient
const mockApiClient = {
  get: jest.fn(),
  post: jest.fn(),
  put: jest.fn(),
  delete: jest.fn(),
} as unknown as ApiClient;

describe('UsersService', () => {
  let usersService: UsersService;

  beforeEach(() => {
    usersService = new UsersService(mockApiClient);
    jest.clearAllMocks();
  });

  describe('getUserProfile', () => {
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

      (mockApiClient.get as jest.Mock).mockResolvedValue(mockProfile);

      const result = await usersService.getUserProfile('user_123');

      expect(mockApiClient.get).toHaveBeenCalledWith('/users/user_123/profile');
      expect(result).toEqual(mockProfile);
    });
  });

  describe('updateUserProfile', () => {
    it('应该正确更新用户资料', async () => {
      const updateData = {
        displayName: '新用户名',
        bio: '这是我的简介',
      };

      const mockUpdatedProfile: UserProfile = {
        id: 'user_123',
        email: 'test@example.com',
        displayName: '新用户名',
        bio: '这是我的简介',
        userType: 'creator',
        status: 'active',
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-02T00:00:00Z',
      };

      (mockApiClient.put as jest.Mock).mockResolvedValue(mockUpdatedProfile);

      const result = await usersService.updateUserProfile('user_123', updateData);

      expect(mockApiClient.put).toHaveBeenCalledWith('/users/user_123/profile', updateData);
      expect(result).toEqual(mockUpdatedProfile);
    });
  });

  describe('getCreator', () => {
    it('应该正确获取创作者详情', async () => {
      const mockCreator: Creator = {
        userId: 'user_123',
        displayName: '创作者',
        bio: '我是一个创作者',
        creationFields: ['插画', '设计'],
        fanbaseSize: 1000,
        verificationStatus: 'verified',
        socialLinks: [
          { platform: 'weibo', url: 'https://weibo.com/test' }
        ],
        createdAt: '2024-01-01T00:00:00Z',
      };

      (mockApiClient.get as jest.Mock).mockResolvedValue(mockCreator);

      const result = await usersService.getCreator('user_123');

      expect(mockApiClient.get).toHaveBeenCalledWith('/creators/user_123');
      expect(result).toEqual(mockCreator);
    });
  });

  describe('applyCreator', () => {
    it('应该正确提交创作者申请', async () => {
      const applicationData = {
        personalInfo: {
          realName: '张三',
          idNumber: '123456789012345678',
          phone: '13800138000',
          address: '北京市朝阳区',
        },
        fanbaseSize: 5000,
        creationFields: ['插画', '漫画'],
        socialLinks: [
          { platform: 'weibo', url: 'https://weibo.com/test', verified: true }
        ],
        applicationReason: '希望通过平台与粉丝更好地互动',
        portfolios: ['file_1', 'file_2'],
      };

      const mockApplication: CreatorApplication = {
        id: 'app_123',
        userId: 'user_123',
        status: 'pending',
        personalInfo: applicationData.personalInfo,
        fanbaseSize: applicationData.fanbaseSize,
        creationFields: applicationData.creationFields,
        socialLinks: applicationData.socialLinks,
        applicationReason: applicationData.applicationReason,
        portfolios: applicationData.portfolios,
        submittedAt: '2024-01-01T00:00:00Z',
      };

      (mockApiClient.post as jest.Mock).mockResolvedValue(mockApplication);

      const result = await usersService.applyCreator(applicationData);

      expect(mockApiClient.post).toHaveBeenCalledWith('/creators/apply', applicationData);
      expect(result).toEqual(mockApplication);
    });
  });

  describe('followCreator', () => {
    it('应该正确关注创作者', async () => {
      (mockApiClient.post as jest.Mock).mockResolvedValue(undefined);

      await usersService.followCreator('creator_123');

      expect(mockApiClient.post).toHaveBeenCalledWith('/creators/creator_123/follow');
    });
  });

  describe('unfollowCreator', () => {
    it('应该正确取消关注创作者', async () => {
      (mockApiClient.delete as jest.Mock).mockResolvedValue(undefined);

      await usersService.unfollowCreator('creator_123');

      expect(mockApiClient.delete).toHaveBeenCalledWith('/creators/creator_123/follow');
    });
  });

  describe('isFollowingCreator', () => {
    it('应该正确检查关注状态 - 已关注', async () => {
      (mockApiClient.get as jest.Mock).mockResolvedValue({});

      const result = await usersService.isFollowingCreator('creator_123');

      expect(mockApiClient.get).toHaveBeenCalledWith('/creators/creator_123/follow/status');
      expect(result).toBe(true);
    });

    it('应该正确检查关注状态 - 未关注', async () => {
      const error = new Error('Not found');
      (error as any).status = 404;
      (mockApiClient.get as jest.Mock).mockRejectedValue(error);

      const result = await usersService.isFollowingCreator('creator_123');

      expect(result).toBe(false);
    });

    it('应该在其他错误时抛出异常', async () => {
      const error = new Error('Server error');
      (error as any).status = 500;
      (mockApiClient.get as jest.Mock).mockRejectedValue(error);

      await expect(usersService.isFollowingCreator('creator_123')).rejects.toThrow('Server error');
    });
  });

  describe('searchCreators', () => {
    it('应该正确搜索创作者', async () => {
      const searchParams = {
        query: '插画师',
        category: '插画',
        sortBy: 'popularity' as const,
        page: 1,
        limit: 20,
      };

      const mockResponse = {
        items: [
          {
            userId: 'creator_1',
            displayName: '插画师A',
            creationFields: ['插画'],
          },
        ],
        pagination: {
          page: 1,
          limit: 20,
          total: 1,
          totalPages: 1,
          hasNext: false,
          hasPrev: false,
        },
      };

      (mockApiClient.get as jest.Mock).mockResolvedValue(mockResponse);

      const result = await usersService.searchCreators(searchParams);

      expect(mockApiClient.get).toHaveBeenCalledWith('/creators/search', { params: searchParams });
      expect(result).toEqual(mockResponse);
    });
  });

  describe('getMyCreatorApplication', () => {
    it('应该正确获取当前用户的创作者申请', async () => {
      const mockApplication: CreatorApplication = {
        id: 'app_123',
        userId: 'user_123',
        status: 'pending',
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
        submittedAt: '2024-01-01T00:00:00Z',
      };

      (mockApiClient.get as jest.Mock).mockResolvedValue(mockApplication);

      const result = await usersService.getMyCreatorApplication();

      expect(mockApiClient.get).toHaveBeenCalledWith('/creators/applications/me');
      expect(result).toEqual(mockApplication);
    });

    it('应该在没有申请记录时返回 null', async () => {
      const error = new Error('Not found');
      (error as any).status = 404;
      (mockApiClient.get as jest.Mock).mockRejectedValue(error);

      const result = await usersService.getMyCreatorApplication();

      expect(result).toBeNull();
    });
  });
});