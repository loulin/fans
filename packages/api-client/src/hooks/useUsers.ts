import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { UsersService } from '../services/users';
import {
  UserProfile,
  Creator,
  Fan,
  CreatorApplication,
  CreateCreatorApplicationRequest,
  UpdateUserProfileRequest,
  GetUsersRequest,
  PaginatedResponse,
} from '@fan-creator/types';

export const useUsersHooks = (usersService: UsersService) => {
  const queryClient = useQueryClient();

  // 查询 hooks
  const useUserProfile = (userId: string, enabled = true) => {
    return useQuery({
      queryKey: ['users', 'profile', userId],
      queryFn: () => usersService.getUserProfile(userId),
      enabled: enabled && !!userId,
      staleTime: 5 * 60 * 1000, // 5分钟
    });
  };

  const useCreator = (creatorId: string, enabled = true) => {
    return useQuery({
      queryKey: ['creators', creatorId],
      queryFn: () => usersService.getCreator(creatorId),
      enabled: enabled && !!creatorId,
      staleTime: 5 * 60 * 1000,
    });
  };

  const useFan = (fanId: string, enabled = true) => {
    return useQuery({
      queryKey: ['fans', fanId],
      queryFn: () => usersService.getFan(fanId),
      enabled: enabled && !!fanId,
      staleTime: 5 * 60 * 1000,
    });
  };

  const useUsers = (params: GetUsersRequest) => {
    return useQuery({
      queryKey: ['users', 'list', params],
      queryFn: () => usersService.getUsers(params),
      staleTime: 2 * 60 * 1000, // 2分钟
    });
  };

  const useCreatorApplications = (params?: {
    page?: number;
    limit?: number;
    status?: string;
  }) => {
    return useQuery({
      queryKey: ['creators', 'applications', params],
      queryFn: () => usersService.getCreatorApplications(params),
      staleTime: 1 * 60 * 1000, // 1分钟
    });
  };

  const useCreatorApplication = (applicationId: string, enabled = true) => {
    return useQuery({
      queryKey: ['creators', 'applications', applicationId],
      queryFn: () => usersService.getCreatorApplication(applicationId),
      enabled: enabled && !!applicationId,
      staleTime: 1 * 60 * 1000,
    });
  };

  const useMyCreatorApplication = () => {
    return useQuery({
      queryKey: ['creators', 'applications', 'me'],
      queryFn: () => usersService.getMyCreatorApplication(),
      staleTime: 1 * 60 * 1000,
    });
  };

  const useCreatorStats = (creatorId: string, enabled = true) => {
    return useQuery({
      queryKey: ['creators', creatorId, 'stats'],
      queryFn: () => usersService.getCreatorStats(creatorId),
      enabled: enabled && !!creatorId,
      staleTime: 5 * 60 * 1000,
    });
  };

  const useFollowedCreators = (params?: {
    page?: number;
    limit?: number;
  }) => {
    return useQuery({
      queryKey: ['users', 'me', 'followed-creators', params],
      queryFn: () => usersService.getFollowedCreators(params),
      staleTime: 2 * 60 * 1000,
    });
  };

  const useCreatorFans = (
    creatorId: string,
    params?: {
      page?: number;
      limit?: number;
      sortBy?: 'followedAt' | 'totalSpent' | 'lastActive';
    },
    enabled = true
  ) => {
    return useQuery({
      queryKey: ['creators', creatorId, 'fans', params],
      queryFn: () => usersService.getCreatorFans(creatorId, params),
      enabled: enabled && !!creatorId,
      staleTime: 2 * 60 * 1000,
    });
  };

  const useIsFollowingCreator = (creatorId: string, enabled = true) => {
    return useQuery({
      queryKey: ['creators', creatorId, 'follow-status'],
      queryFn: () => usersService.isFollowingCreator(creatorId),
      enabled: enabled && !!creatorId,
      staleTime: 1 * 60 * 1000,
    });
  };

  const useSearchCreators = (params: {
    query?: string;
    category?: string;
    location?: string;
    minFans?: number;
    maxFans?: number;
    sortBy?: 'popularity' | 'newest' | 'revenue';
    page?: number;
    limit?: number;
  }) => {
    return useQuery({
      queryKey: ['creators', 'search', params],
      queryFn: () => usersService.searchCreators(params),
      enabled: !!(params.query || params.category || params.location),
      staleTime: 1 * 60 * 1000,
    });
  };

  const useRecommendedCreators = (params?: {
    category?: string;
    limit?: number;
  }) => {
    return useQuery({
      queryKey: ['creators', 'recommended', params],
      queryFn: () => usersService.getRecommendedCreators(params),
      staleTime: 10 * 60 * 1000, // 10分钟
    });
  };

  // 变更 hooks
  const useUpdateUserProfile = () => {
    return useMutation({
      mutationFn: ({ userId, data }: { userId: string; data: UpdateUserProfileRequest }) =>
        usersService.updateUserProfile(userId, data),
      onSuccess: (data, variables) => {
        // 更新用户资料缓存
        queryClient.setQueryData(['users', 'profile', variables.userId], data);
        // 使相关查询失效
        queryClient.invalidateQueries({ queryKey: ['users', 'profile', variables.userId] });
      },
    });
  };

  const useApplyCreator = () => {
    return useMutation({
      mutationFn: (data: CreateCreatorApplicationRequest) =>
        usersService.applyCreator(data),
      onSuccess: () => {
        // 使创作者申请相关查询失效
        queryClient.invalidateQueries({ queryKey: ['creators', 'applications'] });
      },
    });
  };

  const useReviewCreatorApplication = () => {
    return useMutation({
      mutationFn: ({
        applicationId,
        data,
      }: {
        applicationId: string;
        data: {
          status: 'approved' | 'rejected';
          reason?: string;
          feedback?: string;
        };
      }) => usersService.reviewCreatorApplication(applicationId, data),
      onSuccess: (data, variables) => {
        // 更新特定申请的缓存
        queryClient.setQueryData(['creators', 'applications', variables.applicationId], data);
        // 使申请列表失效
        queryClient.invalidateQueries({ queryKey: ['creators', 'applications'] });
      },
    });
  };

  const useWithdrawCreatorApplication = () => {
    return useMutation({
      mutationFn: (applicationId: string) =>
        usersService.withdrawCreatorApplication(applicationId),
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['creators', 'applications'] });
      },
    });
  };

  const useResubmitCreatorApplication = () => {
    return useMutation({
      mutationFn: ({
        applicationId,
        data,
      }: {
        applicationId: string;
        data: CreateCreatorApplicationRequest;
      }) => usersService.resubmitCreatorApplication(applicationId, data),
      onSuccess: (data, variables) => {
        queryClient.setQueryData(['creators', 'applications', variables.applicationId], data);
        queryClient.invalidateQueries({ queryKey: ['creators', 'applications'] });
      },
    });
  };

  const useFollowCreator = () => {
    return useMutation({
      mutationFn: (creatorId: string) => usersService.followCreator(creatorId),
      onSuccess: (_, creatorId) => {
        // 更新关注状态
        queryClient.setQueryData(['creators', creatorId, 'follow-status'], true);
        // 使相关查询失效
        queryClient.invalidateQueries({ queryKey: ['users', 'me', 'followed-creators'] });
        queryClient.invalidateQueries({ queryKey: ['creators', creatorId, 'stats'] });
      },
    });
  };

  const useUnfollowCreator = () => {
    return useMutation({
      mutationFn: (creatorId: string) => usersService.unfollowCreator(creatorId),
      onSuccess: (_, creatorId) => {
        // 更新关注状态
        queryClient.setQueryData(['creators', creatorId, 'follow-status'], false);
        // 使相关查询失效
        queryClient.invalidateQueries({ queryKey: ['users', 'me', 'followed-creators'] });
        queryClient.invalidateQueries({ queryKey: ['creators', creatorId, 'stats'] });
      },
    });
  };

  return {
    // 查询 hooks
    useUserProfile,
    useCreator,
    useFan,
    useUsers,
    useCreatorApplications,
    useCreatorApplication,
    useMyCreatorApplication,
    useCreatorStats,
    useFollowedCreators,
    useCreatorFans,
    useIsFollowingCreator,
    useSearchCreators,
    useRecommendedCreators,

    // 变更 hooks
    useUpdateUserProfile,
    useApplyCreator,
    useReviewCreatorApplication,
    useWithdrawCreatorApplication,
    useResubmitCreatorApplication,
    useFollowCreator,
    useUnfollowCreator,
  };
};