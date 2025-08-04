import { ApiClient } from '../core/client';
import {
  FileUploadResponse,
  PaginatedResponse,
} from '@fan-creator/types';

export class FilesService {
  constructor(private client: ApiClient) {}

  // 单文件上传
  async uploadFile(
    file: File,
    options?: {
      category?: 'avatar' | 'design' | 'portfolio' | 'product' | 'document';
      isPublic?: boolean;
      onProgress?: (progress: number) => void;
    }
  ): Promise<FileUploadResponse> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('category', options?.category || 'document');
    formData.append('isPublic', String(options?.isPublic || false));

    return this.client.upload<FileUploadResponse>('/files/upload', formData, {
      onUploadProgress: (progressEvent) => {
        if (options?.onProgress && progressEvent.total) {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          options.onProgress(progress);
        }
      },
    });
  }

  // 批量文件上传
  async uploadFiles(
    files: File[],
    options?: {
      category?: 'avatar' | 'design' | 'portfolio' | 'product' | 'document';
      isPublic?: boolean;
      onProgress?: (progress: number) => void;
    }
  ): Promise<FileUploadResponse[]> {
    const formData = new FormData();
    files.forEach((file, index) => {
      formData.append(`files`, file);
    });
    formData.append('category', options?.category || 'document');
    formData.append('isPublic', String(options?.isPublic || false));

    return this.client.upload<FileUploadResponse[]>('/files/upload/batch', formData, {
      onUploadProgress: (progressEvent) => {
        if (options?.onProgress && progressEvent.total) {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          options.onProgress(progress);
        }
      },
    });
  }

  // 获取文件详情
  async getFile(fileId: string): Promise<FileUploadResponse> {
    return this.client.get<FileUploadResponse>(`/files/${fileId}`);
  }

  // 获取文件列表
  async getFiles(params?: {
    category?: string;
    isPublic?: boolean;
    userId?: string;
    page?: number;
    limit?: number;
    sortBy?: 'uploadedAt' | 'filename' | 'size';
    sortOrder?: 'asc' | 'desc';
  }): Promise<PaginatedResponse<FileUploadResponse>> {
    return this.client.get<PaginatedResponse<FileUploadResponse>>('/files', { params });
  }

  // 获取当前用户的文件列表
  async getMyFiles(params?: {
    category?: string;
    page?: number;
    limit?: number;
    sortBy?: 'uploadedAt' | 'filename' | 'size';
    sortOrder?: 'asc' | 'desc';
  }): Promise<PaginatedResponse<FileUploadResponse>> {
    return this.client.get<PaginatedResponse<FileUploadResponse>>('/files/me', { params });
  }

  // 删除文件
  async deleteFile(fileId: string): Promise<void> {
    await this.client.delete(`/files/${fileId}`);
  }

  // 批量删除文件
  async deleteFiles(fileIds: string[]): Promise<{
    successful: string[];
    failed: Array<{
      fileId: string;
      error: string;
    }>;
  }> {
    return this.client.post('/files/delete/batch', { fileIds });
  }

  // 更新文件信息
  async updateFile(
    fileId: string,
    data: {
      filename?: string;
      isPublic?: boolean;
      category?: 'avatar' | 'design' | 'portfolio' | 'product' | 'document';
    }
  ): Promise<FileUploadResponse> {
    return this.client.put<FileUploadResponse>(`/files/${fileId}`, data);
  }

  // 获取文件下载链接
  async getDownloadUrl(fileId: string, expiresIn?: number): Promise<{
    downloadUrl: string;
    expiresAt: string;
  }> {
    return this.client.get(`/files/${fileId}/download-url`, {
      params: { expiresIn },
    });
  }

  // 获取文件预览链接
  async getPreviewUrl(fileId: string): Promise<{
    previewUrl: string;
    thumbnailUrl?: string;
  }> {
    return this.client.get(`/files/${fileId}/preview-url`);
  }

  // 复制文件
  async copyFile(fileId: string, newFilename?: string): Promise<FileUploadResponse> {
    return this.client.post<FileUploadResponse>(`/files/${fileId}/copy`, {
      filename: newFilename,
    });
  }

  // 移动文件到不同分类
  async moveFile(
    fileId: string,
    category: 'avatar' | 'design' | 'portfolio' | 'product' | 'document'
  ): Promise<FileUploadResponse> {
    return this.client.put<FileUploadResponse>(`/files/${fileId}/move`, { category });
  }

  // 获取文件使用统计
  async getFileStats(fileId: string): Promise<{
    downloadCount: number;
    viewCount: number;
    lastAccessed?: string;
    usedInProjects: Array<{
      projectId: string;
      projectTitle: string;
      usedAt: string;
    }>;
  }> {
    return this.client.get(`/files/${fileId}/stats`);
  }

  // 搜索文件
  async searchFiles(params: {
    query?: string;
    category?: string;
    mimeType?: string;
    minSize?: number;
    maxSize?: number;
    uploadedAfter?: string;
    uploadedBefore?: string;
    page?: number;
    limit?: number;
  }): Promise<PaginatedResponse<FileUploadResponse>> {
    return this.client.get<PaginatedResponse<FileUploadResponse>>('/files/search', { params });
  }

  // 获取存储使用情况
  async getStorageUsage(): Promise<{
    totalUsed: number;
    totalLimit: number;
    usagePercentage: number;
    breakdown: Array<{
      category: string;
      size: number;
      count: number;
      percentage: number;
    }>;
  }> {
    return this.client.get('/files/storage/usage');
  }

  // 清理未使用的文件
  async cleanupUnusedFiles(olderThanDays: number = 30): Promise<{
    deletedCount: number;
    freedSpace: number;
    deletedFiles: string[];
  }> {
    return this.client.post('/files/cleanup', { olderThanDays });
  }

  // 生成文件缩略图
  async generateThumbnail(
    fileId: string,
    options?: {
      width?: number;
      height?: number;
      quality?: number;
    }
  ): Promise<{
    thumbnailUrl: string;
    thumbnailId: string;
  }> {
    return this.client.post(`/files/${fileId}/thumbnail`, options);
  }

  // 压缩文件
  async compressFile(
    fileId: string,
    options?: {
      quality?: number;
      maxWidth?: number;
      maxHeight?: number;
    }
  ): Promise<FileUploadResponse> {
    return this.client.post<FileUploadResponse>(`/files/${fileId}/compress`, options);
  }

  // 获取文件分享链接
  async getShareLink(
    fileId: string,
    options?: {
      expiresIn?: number; // 秒
      password?: string;
      downloadLimit?: number;
    }
  ): Promise<{
    shareUrl: string;
    shareId: string;
    expiresAt?: string;
    downloadLimit?: number;
  }> {
    return this.client.post(`/files/${fileId}/share`, options);
  }

  // 撤销文件分享链接
  async revokeShareLink(shareId: string): Promise<void> {
    await this.client.delete(`/files/shares/${shareId}`);
  }

  // 获取文件分享统计
  async getShareStats(shareId: string): Promise<{
    shareId: string;
    fileId: string;
    createdAt: string;
    expiresAt?: string;
    downloadCount: number;
    downloadLimit?: number;
    lastDownloaded?: string;
    isActive: boolean;
  }> {
    return this.client.get(`/files/shares/${shareId}/stats`);
  }

  // 通过分享链接下载文件
  async downloadSharedFile(shareId: string, password?: string): Promise<{
    downloadUrl: string;
    filename: string;
    size: number;
  }> {
    return this.client.post(`/files/shares/${shareId}/download`, { password });
  }
}