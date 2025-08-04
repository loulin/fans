import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ProjectsService } from '../services/projects';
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

export const useProjectsHooks = (projectsService: ProjectsService) => {
  const queryClient = useQueryClient();

  // 查询 hooks
  const useProject = (projectId: string, enabled = true) => {
    return useQuery({
      queryKey: ['projects', projectId],
      queryFn: () => projectsService.getProject(projectId),
      enabled: enabled && !!projectId,
      staleTime: 2 * 60 * 1000, // 2分钟
    });
  };

  const usePresaleProject = (projectId: string, enabled = true) => {
    return useQuery({
      queryKey: ['projects', 'presale', projectId],
      queryFn: () => projectsService.getPresaleProject(projectId),
      enabled: enabled && !!projectId,
      staleTime: 2 * 60 * 1000,
    });
  };

  const useEventProject = (projectId: string, enabled = true) => {
    return useQuery({
      queryKey: ['projects', 'events', projectId],
      queryFn: () => projectsService.getEventProject(projectId),
      enabled: enabled && !!projectId,
      staleTime: 2 * 60 * 1000,
    });
  };

  const useProjects = (params: GetProjectsRequest) => {
    return useQuery({
      queryKey: ['projects', 'list', params],
      queryFn: () => projectsService.getProjects(params),
      staleTime: 1 * 60 * 1000, // 1分钟
    });
  };

  const useCreatorProjects = (
    creatorId: string,
    params?: {
      projectType?: 'presale' | 'event';
      status?: string;
      page?: number;
      limit?: number;
    },
    enabled = true
  ) => {
    return useQuery({
      queryKey: ['creators', creatorId, 'projects', params],
      queryFn: () => projectsService.getCreatorProjects(creatorId, params),
      enabled: enabled && !!creatorId,
      staleTime: 2 * 60 * 1000,
    });
  };

  const useProjectUpdates = (
    projectId: string,
    params?: {
      page?: number;
      limit?: number;
    },
    enabled = true
  ) => {
    return useQuery({
      queryKey: ['projects', projectId, 'updates', params],
      queryFn: () => projectsService.getProjectUpdates(projectId, params),
      enabled: enabled && !!projectId,
      staleTime: 1 * 60 * 1000,
    });
  };

  const useProjectComments = (
    projectId: string,
    params?: {
      page?: number;
      limit?: number;
      sortBy?: 'newest' | 'oldest' | 'rating';
    },
    enabled = true
  ) => {
    return useQuery({
      queryKey: ['projects', projectId, 'comments', params],
      queryFn: () => projectsService.getProjectComments(projectId, params),
      enabled: enabled && !!projectId,
      staleTime: 30 * 1000, // 30秒
    });
  };

  const useBookmarkedProjects = (params?: {
    page?: number;
    limit?: number;
  }) => {
    return useQuery({
      queryKey: ['users', 'me', 'bookmarked-projects', params],
      queryFn: () => projectsService.getBookmarkedProjects(params),
      staleTime: 2 * 60 * 1000,
    });
  };

  const usePricingSuggestion = (data: {
    productType: string;
    targetQuantity: number;
    category?: string;
    specifications?: Record<string, any>;
  }) => {
    return useQuery({
      queryKey: ['projects', 'pricing-suggestion', data],
      queryFn: () => projectsService.getPricingSuggestion(data),
      enabled: !!(data.productType && data.targetQuantity),
      staleTime: 5 * 60 * 1000, // 5分钟
    });
  };

  const useProjectStats = (projectId: string, enabled = true) => {
    return useQuery({
      queryKey: ['projects', projectId, 'stats'],
      queryFn: () => projectsService.getProjectStats(projectId),
      enabled: enabled && !!projectId,
      staleTime: 1 * 60 * 1000,
    });
  };

  const useSearchProjects = (params: {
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
  }) => {
    return useQuery({
      queryKey: ['projects', 'search', params],
      queryFn: () => projectsService.searchProjects(params),
      enabled: !!(params.query || params.category || params.location),
      staleTime: 1 * 60 * 1000,
    });
  };

  const useTrendingProjects = (params?: {
    category?: string;
    projectType?: 'presale' | 'event';
    period?: 'day' | 'week' | 'month';
    limit?: number;
  }) => {
    return useQuery({
      queryKey: ['projects', 'trending', params],
      queryFn: () => projectsService.getTrendingProjects(params),
      staleTime: 5 * 60 * 1000, // 5分钟
    });
  };

  const useRecommendedProjects = (params?: {
    category?: string;
    limit?: number;
  }) => {
    return useQuery({
      queryKey: ['projects', 'recommended', params],
      queryFn: () => projectsService.getRecommendedProjects(params),
      staleTime: 10 * 60 * 1000, // 10分钟
    });
  };

  const useEndingSoonProjects = (params?: {
    hours?: number;
    limit?: number;
  }) => {
    return useQuery({
      queryKey: ['projects', 'ending-soon', params],
      queryFn: () => projectsService.getEndingSoonProjects(params),
      staleTime: 5 * 60 * 1000,
    });
  };

  const useProjectParticipants = (
    projectId: string,
    params?: {
      page?: number;
      limit?: number;
      sortBy?: 'joinedAt' | 'amount' | 'quantity';
    },
    enabled = true
  ) => {
    return useQuery({
      queryKey: ['projects', projectId, 'participants', params],
      queryFn: () => projectsService.getProjectParticipants(projectId, params),
      enabled: enabled && !!projectId,
      staleTime: 1 * 60 * 1000,
    });
  };

  const useIsUserParticipated = (projectId: string, enabled = true) => {
    return useQuery({
      queryKey: ['projects', projectId, 'participation-status'],
      queryFn: () => projectsService.isUserParticipated(projectId),
      enabled: enabled && !!projectId,
      staleTime: 30 * 1000, // 30秒
    });
  };

  const useProjectProgress = (projectId: string, enabled = true) => {
    return useQuery({
      queryKey: ['projects', projectId, 'progress'],
      queryFn: () => projectsService.getProjectProgress(projectId),
      enabled: enabled && !!projectId,
      staleTime: 30 * 1000, // 30秒，实时性要求高
      refetchInterval: 60 * 1000, // 每分钟自动刷新
    });
  };

  // 变更 hooks
  const useCreatePresaleProject = () => {
    return useMutation({
      mutationFn: (data: CreatePresaleProjectRequest) =>
        projectsService.createPresaleProject(data),
      onSuccess: (data) => {
        // 使项目列表失效
        queryClient.invalidateQueries({ queryKey: ['projects', 'list'] });
        queryClient.invalidateQueries({ queryKey: ['creators', data.creatorId, 'projects'] });
      },
    });
  };

  const useCreateEventProject = () => {
    return useMutation({
      mutationFn: (data: CreateEventProjectRequest) =>
        projectsService.createEventProject(data),
      onSuccess: (data) => {
        queryClient.invalidateQueries({ queryKey: ['projects', 'list'] });
        queryClient.invalidateQueries({ queryKey: ['creators', data.creatorId, 'projects'] });
      },
    });
  };

  const useUpdateProjectStatus = () => {
    return useMutation({
      mutationFn: ({ projectId, data }: { projectId: string; data: UpdateProjectStatusRequest }) =>
        projectsService.updateProjectStatus(projectId, data),
      onSuccess: (data, variables) => {
        // 更新项目缓存
        queryClient.setQueryData(['projects', variables.projectId], data);
        // 使相关查询失效
        queryClient.invalidateQueries({ queryKey: ['projects', variables.projectId] });
        queryClient.invalidateQueries({ queryKey: ['projects', 'list'] });
      },
    });
  };

  const useUpdateProject = () => {
    return useMutation({
      mutationFn: ({
        projectId,
        data,
      }: {
        projectId: string;
        data: Partial<CreatePresaleProjectRequest | CreateEventProjectRequest>;
      }) => projectsService.updateProject(projectId, data),
      onSuccess: (data, variables) => {
        queryClient.setQueryData(['projects', variables.projectId], data);
        queryClient.invalidateQueries({ queryKey: ['projects', variables.projectId] });
      },
    });
  };

  const useDeleteProject = () => {
    return useMutation({
      mutationFn: (projectId: string) => projectsService.deleteProject(projectId),
      onSuccess: (_, projectId) => {
        // 移除项目缓存
        queryClient.removeQueries({ queryKey: ['projects', projectId] });
        // 使项目列表失效
        queryClient.invalidateQueries({ queryKey: ['projects', 'list'] });
      },
    });
  };

  const useCreateProjectUpdate = () => {
    return useMutation({
      mutationFn: ({ projectId, data }: { projectId: string; data: CreateProjectUpdateRequest }) =>
        projectsService.createProjectUpdate(projectId, data),
      onSuccess: (data, variables) => {
        // 使项目更新列表失效
        queryClient.invalidateQueries({ queryKey: ['projects', variables.projectId, 'updates'] });
      },
    });
  };

  const useCreateProjectComment = () => {
    return useMutation({
      mutationFn: ({ projectId, data }: { projectId: string; data: CreateProjectCommentRequest }) =>
        projectsService.createProjectComment(projectId, data),
      onSuccess: (data, variables) => {
        // 使评论列表失效
        queryClient.invalidateQueries({ queryKey: ['projects', variables.projectId, 'comments'] });
        // 更新项目统计
        queryClient.invalidateQueries({ queryKey: ['projects', variables.projectId, 'stats'] });
      },
    });
  };

  const useDeleteProjectComment = () => {
    return useMutation({
      mutationFn: ({ projectId, commentId }: { projectId: string; commentId: string }) =>
        projectsService.deleteProjectComment(projectId, commentId),
      onSuccess: (_, variables) => {
        queryClient.invalidateQueries({ queryKey: ['projects', variables.projectId, 'comments'] });
        queryClient.invalidateQueries({ queryKey: ['projects', variables.projectId, 'stats'] });
      },
    });
  };

  const useLikeProject = () => {
    return useMutation({
      mutationFn: (projectId: string) => projectsService.likeProject(projectId),
      onSuccess: (_, projectId) => {
        // 使项目统计失效
        queryClient.invalidateQueries({ queryKey: ['projects', projectId, 'stats'] });
      },
    });
  };

  const useUnlikeProject = () => {
    return useMutation({
      mutationFn: (projectId: string) => projectsService.unlikeProject(projectId),
      onSuccess: (_, projectId) => {
        queryClient.invalidateQueries({ queryKey: ['projects', projectId, 'stats'] });
      },
    });
  };

  const useBookmarkProject = () => {
    return useMutation({
      mutationFn: (projectId: string) => projectsService.bookmarkProject(projectId),
      onSuccess: () => {
        // 使收藏列表失效
        queryClient.invalidateQueries({ queryKey: ['users', 'me', 'bookmarked-projects'] });
      },
    });
  };

  const useUnbookmarkProject = () => {
    return useMutation({
      mutationFn: (projectId: string) => projectsService.unbookmarkProject(projectId),
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['users', 'me', 'bookmarked-projects'] });
      },
    });
  };

  const usePublishProject = () => {
    return useMutation({
      mutationFn: (projectId: string) => projectsService.publishProject(projectId),
      onSuccess: (data, projectId) => {
        queryClient.setQueryData(['projects', projectId], data);
        queryClient.invalidateQueries({ queryKey: ['projects', 'list'] });
      },
    });
  };

  const useCancelProject = () => {
    return useMutation({
      mutationFn: ({ projectId, reason }: { projectId: string; reason: string }) =>
        projectsService.cancelProject(projectId, reason),
      onSuccess: (data, variables) => {
        queryClient.setQueryData(['projects', variables.projectId], data);
        queryClient.invalidateQueries({ queryKey: ['projects', 'list'] });
      },
    });
  };

  return {
    // 查询 hooks
    useProject,
    usePresaleProject,
    useEventProject,
    useProjects,
    useCreatorProjects,
    useProjectUpdates,
    useProjectComments,
    useBookmarkedProjects,
    usePricingSuggestion,
    useProjectStats,
    useSearchProjects,
    useTrendingProjects,
    useRecommendedProjects,
    useEndingSoonProjects,
    useProjectParticipants,
    useIsUserParticipated,
    useProjectProgress,

    // 变更 hooks
    useCreatePresaleProject,
    useCreateEventProject,
    useUpdateProjectStatus,
    useUpdateProject,
    useDeleteProject,
    useCreateProjectUpdate,
    useCreateProjectComment,
    useDeleteProjectComment,
    useLikeProject,
    useUnlikeProject,
    useBookmarkProject,
    useUnbookmarkProject,
    usePublishProject,
    useCancelProject,
  };
};