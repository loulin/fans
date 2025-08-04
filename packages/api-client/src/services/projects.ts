import { ApiClient } from '../core/client';
import {
  Project,
  PresaleProject,
  EventProject,
  ProjectDetails,
  ProjectUpdate,
  ProjectComment,
  PricingSuggestion,
  ProjectStats,
  CreatePresaleProjectRequest,
  CreateEventProjectRequest,
  UpdateProjectStatusRequest,
  GetProjectsRequest,
  CreateProjectUpdateRequest,
  CreateProjectCommentRequest,
  PaginatedResponse,
} from '@fan-creator/types';

export class ProjectsService {
  constructor(private client: ApiClient) {}

  // 获取项目详情
  async getProject(projectId: string): Promise<ProjectDetails> {
    return this.client.get<ProjectDetails>(`/projects/${projectId}`);
  }

  // 获取预售项目详情
  async getPresaleProject(projectId: string): Promise<PresaleProject> {
    return this.client.get<PresaleProject>(`/projects/presale/${projectId}`);
  }

  // 获取活动项目详情
  async getEventProject(projectId: string): Promise<EventProject> {
    return this.client.get<EventProject>(`/projects/events/${projectId}`);
  }

  // 获取项目列表
  async getProjects(params: GetProjectsRequest): Promise<PaginatedResponse<Project>> {
    return this.client.get<PaginatedResponse<Project>>('/projects', { params });
  }

  // 创建预售项目
  async createPresaleProject(data: CreatePresaleProjectRequest): Promise<Project> {
    return this.client.post<Project>('/projects/presale', data);
  }

  // 创建活动项目
  async createEventProject(data: CreateEventProjectRequest): Promise<Project> {
    return this.client.post<Project>('/projects/events', data);
  }

  // 更新项目状态
  async updateProjectStatus(projectId: string, data: UpdateProjectStatusRequest): Promise<Project> {
    return this.client.put<Project>(`/projects/${projectId}/status`, data);
  }

  // 更新项目信息
  async updateProject(projectId: string, data: Partial<CreatePresaleProjectRequest | CreateEventProjectRequest>): Promise<Project> {
    return this.client.put<Project>(`/projects/${projectId}`, data);
  }

  // 删除项目
  async deleteProject(projectId: string): Promise<void> {
    await this.client.delete(`/projects/${projectId}`);
  }

  // 获取创作者的项目列表
  async getCreatorProjects(
    creatorId: string,
    params?: {
      projectType?: 'presale' | 'event';
      status?: string;
      page?: number;
      limit?: number;
    }
  ): Promise<PaginatedResponse<Project>> {
    return this.client.get<PaginatedResponse<Project>>(`/creators/${creatorId}/projects`, { params });
  }

  // 获取项目更新列表
  async getProjectUpdates(
    projectId: string,
    params?: {
      page?: number;
      limit?: number;
    }
  ): Promise<PaginatedResponse<ProjectUpdate>> {
    return this.client.get<PaginatedResponse<ProjectUpdate>>(`/projects/${projectId}/updates`, { params });
  }

  // 创建项目更新
  async createProjectUpdate(projectId: string, data: CreateProjectUpdateRequest): Promise<ProjectUpdate> {
    return this.client.post<ProjectUpdate>(`/projects/${projectId}/updates`, data);
  }

  // 获取项目评论列表
  async getProjectComments(
    projectId: string,
    params?: {
      page?: number;
      limit?: number;
      sortBy?: 'newest' | 'oldest' | 'rating';
    }
  ): Promise<PaginatedResponse<ProjectComment>> {
    return this.client.get<PaginatedResponse<ProjectComment>>(`/projects/${projectId}/comments`, { params });
  }

  // 创建项目评论
  async createProjectComment(projectId: string, data: CreateProjectCommentRequest): Promise<ProjectComment> {
    return this.client.post<ProjectComment>(`/projects/${projectId}/comments`, data);
  }

  // 删除项目评论
  async deleteProjectComment(projectId: string, commentId: string): Promise<void> {
    await this.client.delete(`/projects/${projectId}/comments/${commentId}`);
  }

  // 点赞/取消点赞项目
  async likeProject(projectId: string): Promise<void> {
    await this.client.post(`/projects/${projectId}/like`);
  }

  async unlikeProject(projectId: string): Promise<void> {
    await this.client.delete(`/projects/${projectId}/like`);
  }

  // 收藏/取消收藏项目
  async bookmarkProject(projectId: string): Promise<void> {
    await this.client.post(`/projects/${projectId}/bookmark`);
  }

  async unbookmarkProject(projectId: string): Promise<void> {
    await this.client.delete(`/projects/${projectId}/bookmark`);
  }

  // 获取收藏的项目列表
  async getBookmarkedProjects(params?: {
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<Project>> {
    return this.client.get<PaginatedResponse<Project>>('/users/me/bookmarked-projects', { params });
  }

  // 获取智能定价建议
  async getPricingSuggestion(data: {
    productType: string;
    targetQuantity: number;
    category?: string;
    specifications?: Record<string, any>;
  }): Promise<PricingSuggestion> {
    return this.client.post<PricingSuggestion>('/projects/pricing-suggestion', data);
  }

  // 获取项目统计信息
  async getProjectStats(projectId: string): Promise<ProjectStats> {
    return this.client.get<ProjectStats>(`/projects/${projectId}/stats`);
  }

  // 搜索项目
  async searchProjects(params: {
    query?: string;
    category?: string;
    projectType?: 'presale' | 'event';
    status?: string;
    priceRange?: {
      min: number;
      max: number;
    };
    location?: string;
    sortBy?: 'newest' | 'popular' | 'ending_soon' | 'price_low' | 'price_high';
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<Project>> {
    return this.client.get<PaginatedResponse<Project>>('/projects/search', { params });
  }

  // 获取热门项目
  async getTrendingProjects(params?: {
    category?: string;
    projectType?: 'presale' | 'event';
    period?: 'day' | 'week' | 'month';
    limit?: number;
  }): Promise<Project[]> {
    return this.client.get<Project[]>('/projects/trending', { params });
  }

  // 获取推荐项目
  async getRecommendedProjects(params?: {
    category?: string;
    limit?: number;
  }): Promise<Project[]> {
    return this.client.get<Project[]>('/projects/recommended', { params });
  }

  // 获取即将结束的项目
  async getEndingSoonProjects(params?: {
    hours?: number; // 多少小时内结束
    limit?: number;
  }): Promise<Project[]> {
    return this.client.get<Project[]>('/projects/ending-soon', { params });
  }

  // 获取项目参与者列表
  async getProjectParticipants(
    projectId: string,
    params?: {
      page?: number;
      limit?: number;
      sortBy?: 'joinedAt' | 'amount' | 'quantity';
    }
  ): Promise<PaginatedResponse<{
    userId: string;
    displayName: string;
    avatar?: string;
    joinedAt: string;
    amount: number;
    quantity: number;
    isAnonymous: boolean;
  }>> {
    return this.client.get(`/projects/${projectId}/participants`, { params });
  }

  // 检查用户是否已参与项目
  async isUserParticipated(projectId: string): Promise<boolean> {
    try {
      await this.client.get(`/projects/${projectId}/participation/status`);
      return true;
    } catch (error: any) {
      if (error.status === 404) {
        return false;
      }
      throw error;
    }
  }

  // 获取项目进度
  async getProjectProgress(projectId: string): Promise<{
    currentAmount: number;
    targetAmount: number;
    currentQuantity: number;
    targetQuantity: number;
    progressPercentage: number;
    remainingTime: number; // 剩余时间（秒）
    participantCount: number;
  }> {
    return this.client.get(`/projects/${projectId}/progress`);
  }

  // 发布项目（从草稿状态）
  async publishProject(projectId: string): Promise<Project> {
    return this.client.post<Project>(`/projects/${projectId}/publish`);
  }

  // 取消项目
  async cancelProject(projectId: string, reason: string): Promise<Project> {
    return this.client.post<Project>(`/projects/${projectId}/cancel`, { reason });
  }
}