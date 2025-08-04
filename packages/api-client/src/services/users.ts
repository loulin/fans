import { ApiClient } from '../core/client';
import {
  UserProfile,
  Creator,
  Fan,
  CreatorApplication,
  CreateCreatorApplicationRequest,
  UpdateUserProfileRequest,
  GetUsersRequest,
  GetUserProfileResponse,
  GetCreatorResponse,
  GetFanResponse,
  GetUsersResponse,
  CreateCreatorApplicationResponse,
  GetCreatorApplicationsResponse,
  ReviewCreatorApplicationResponse,
  PaginatedResponse,
} from '@fan-creator/types';

export class UsersService {
  constructor(private client: ApiClient) {}

  // 获取用户资料
  async getUserProfile(userId: string): Promise<UserProfile> {
    return this.client.get<UserProfile>(`/users/${userId}/profile`);
  }

  // 更新用户资料
  async updateUserProfile(userId: string, data: UpdateUserProfileRequest): Promise<UserProfile> {
    return this.client.put<UserProfile>(`/users/${userId}/profile`, data);
  }

  // 获取创作者详情
  async getCreator(creatorId: string): Promise<Creator> {
    return this.client.get<Creator>(`/creators/${creatorId}`);
  }

  // 获取粉丝详情
  async getFan(fanId: string): Promise<Fan> {
    return this.client.get<Fan>(`/fans/${fanId}`);
  }

  // 获取用户列表（管理员功能）
  async getUsers(params: GetUsersRequest): Promise<PaginatedResponse<UserProfile>> {
    return this.client.get<PaginatedResponse<UserProfile>>('/users', { params });
  }

  // 创作者申请入驻
  async applyCreator(data: CreateCreatorApplicationRequest): Promise<CreatorApplication> {
    return this.client.post<CreatorApplication>('/creators/apply', data);
  }

  // 获取创作者申请列表（管理员功能）
  async getCreatorApplications(params?: {
    page?: number;
    limit?: number;
    status?: string;
  }): Promise<PaginatedResponse<CreatorApplication>> {
    return this.client.get<PaginatedResponse<CreatorApplication>>('/creators/applications', { params });
  }

  // 审核创作者申请（管理员功能）
  async reviewCreatorApplication(
    applicationId: string,
    data: {
      status: 'approved' | 'rejected';
      reason?: string;
      feedback?: string;
    }
  ): Promise<CreatorApplication> {
    return this.client.put<CreatorApplication>(`/creators/applications/${applicationId}/review`, data);
  }

  // 获取创作者申请详情
  async getCreatorApplication(applicationId: string): Promise<CreatorApplication> {
    return this.client.get<CreatorApplication>(`/creators/applications/${applicationId}`);
  }

  // 获取当前用户的创作者申请状态
  async getMyCreatorApplication(): Promise<CreatorApplication | null> {
    try {
      return await this.client.get<CreatorApplication>('/creators/applications/me');
    } catch (error: any) {
      if (error.status === 404) {
        return null; // 没有申请记录
      }
      throw error;
    }
  }

  // 撤销创作者申请
  async withdrawCreatorApplication(applicationId: string): Promise<void> {
    await this.client.delete(`/creators/applications/${applicationId}`);
  }

  // 重新提交创作者申请
  async resubmitCreatorApplication(
    applicationId: string,
    data: CreateCreatorApplicationRequest
  ): Promise<CreatorApplication> {
    return this.client.put<CreatorApplication>(`/creators/applications/${applicationId}/resubmit`, data);
  }

  // 获取创作者统计信息
  async getCreatorStats(creatorId: string): Promise<{
    totalProjects: number;
    activeProjects: number;
    completedProjects: number;
    totalRevenue: number;
    totalFans: number;
    successRate: number;
  }> {
    return this.client.get(`/creators/${creatorId}/stats`);
  }

  // 关注/取消关注创作者
  async followCreator(creatorId: string): Promise<void> {
    await this.client.post(`/creators/${creatorId}/follow`);
  }

  async unfollowCreator(creatorId: string): Promise<void> {
    await this.client.delete(`/creators/${creatorId}/follow`);
  }

  // 获取关注的创作者列表
  async getFollowedCreators(params?: {
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<Creator>> {
    return this.client.get<PaginatedResponse<Creator>>('/users/me/followed-creators', { params });
  }

  // 获取粉丝列表（创作者功能）
  async getCreatorFans(
    creatorId: string,
    params?: {
      page?: number;
      limit?: number;
      sortBy?: 'followedAt' | 'totalSpent' | 'lastActive';
    }
  ): Promise<PaginatedResponse<Fan & { followedAt: string; totalSpent: number; lastActive: string }>> {
    return this.client.get<PaginatedResponse<Fan & { followedAt: string; totalSpent: number; lastActive: string }>>(
      `/creators/${creatorId}/fans`,
      { params }
    );
  }

  // 检查是否已关注创作者
  async isFollowingCreator(creatorId: string): Promise<boolean> {
    try {
      await this.client.get(`/creators/${creatorId}/follow/status`);
      return true;
    } catch (error: any) {
      if (error.status === 404) {
        return false;
      }
      throw error;
    }
  }

  // 搜索创作者
  async searchCreators(params: {
    query?: string;
    category?: string;
    location?: string;
    minFans?: number;
    maxFans?: number;
    sortBy?: 'popularity' | 'newest' | 'revenue';
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<Creator>> {
    return this.client.get<PaginatedResponse<Creator>>('/creators/search', { params });
  }

  // 获取推荐创作者
  async getRecommendedCreators(params?: {
    category?: string;
    limit?: number;
  }): Promise<Creator[]> {
    return this.client.get<Creator[]>('/creators/recommended', { params });
  }
}