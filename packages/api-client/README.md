# @fan-creator/api-client

粉丝创作者平台的统一 API 客户端 SDK，集成了 React Query 和完整的错误处理机制。

## 特性

- 🚀 **统一的 API 调用封装** - 所有 API 端点的类型安全调用
- 🔄 **自动重试机制** - 网络错误和服务器错误的智能重试
- 🛡️ **完整的错误处理** - 统一的错误格式和处理策略
- ⚡ **React Query 集成** - 开箱即用的查询和变更 hooks
- 🔐 **认证支持** - 自动添加认证 token 和处理认证错误
- 📁 **文件上传** - 支持单文件和批量文件上传，带进度回调
- 🎯 **TypeScript 支持** - 完整的类型定义和智能提示

## 安装

```bash
pnpm add @fan-creator/api-client @fan-creator/types @tanstack/react-query
```

## 基础用法

### 1. 创建 API 客户端

```typescript
import { FanCreatorApiClient } from '@fan-creator/api-client';

const apiClient = new FanCreatorApiClient({
  baseURL: 'https://api.fancreator.com/v1',
  timeout: 10000,
  retries: 3,
  getAuthToken: () => {
    // 从本地存储或状态管理中获取 token
    return localStorage.getItem('authToken');
  },
  onAuthError: () => {
    // 处理认证错误，如跳转到登录页
    window.location.href = '/login';
  },
  onError: (error) => {
    // 全局错误处理
    console.error('API Error:', error);
  },
});
```

### 2. 使用服务类直接调用 API

```typescript
// 用户相关操作
const userProfile = await apiClient.users.getUserProfile('user_123');
const creator = await apiClient.users.getCreator('creator_123');

// 项目相关操作
const project = await apiClient.projects.getProject('project_123');
const projects = await apiClient.projects.getProjects({
  page: 1,
  limit: 20,
  projectType: 'presale',
});

// 订单相关操作
const order = await apiClient.orders.createOrder({
  projectId: 'project_123',
  items: [
    {
      projectId: 'project_123',
      quantity: 2,
      unitPrice: 99.00,
    },
  ],
});

// 文件上传
const file = new File(['content'], 'test.txt');
const uploadResult = await apiClient.files.uploadFile(file, {
  category: 'design',
  onProgress: (progress) => {
    console.log(`上传进度: ${progress}%`);
  },
});
```

### 3. 在 React 中使用 Provider

```tsx
import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { FanCreatorApiProvider } from '@fan-creator/api-client';

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <FanCreatorApiProvider
        config={{
          baseURL: process.env.REACT_APP_API_URL!,
          getAuthToken: () => localStorage.getItem('authToken'),
          onAuthError: () => {
            // 处理认证错误
            localStorage.removeItem('authToken');
            window.location.href = '/login';
          },
        }}
      >
        <YourAppComponents />
      </FanCreatorApiProvider>
    </QueryClientProvider>
  );
}
```

### 4. 使用 React Query Hooks

```tsx
import React from 'react';
import { useFanCreatorApiHooks } from '@fan-creator/api-client';

function UserProfile({ userId }: { userId: string }) {
  const { users } = useFanCreatorApiHooks();
  
  // 查询用户资料
  const { data: userProfile, isLoading, error } = users.useUserProfile(userId);
  
  // 更新用户资料的变更
  const updateProfileMutation = users.useUpdateUserProfile();
  
  const handleUpdateProfile = (data: { displayName: string; bio: string }) => {
    updateProfileMutation.mutate({
      userId,
      data,
    });
  };

  if (isLoading) return <div>加载中...</div>;
  if (error) return <div>错误: {error.message}</div>;

  return (
    <div>
      <h1>{userProfile?.displayName}</h1>
      <p>{userProfile?.bio}</p>
      <button
        onClick={() => handleUpdateProfile({
          displayName: '新名称',
          bio: '新简介',
        })}
        disabled={updateProfileMutation.isPending}
      >
        {updateProfileMutation.isPending ? '更新中...' : '更新资料'}
      </button>
    </div>
  );
}

function CreatorProjects({ creatorId }: { creatorId: string }) {
  const { projects } = useFanCreatorApiHooks();
  
  // 获取创作者的项目列表
  const { data: projectsData } = projects.useCreatorProjects(creatorId, {
    page: 1,
    limit: 10,
  });
  
  // 创建新项目
  const createProjectMutation = projects.useCreatePresaleProject();
  
  return (
    <div>
      <h2>我的项目</h2>
      {projectsData?.items.map((project) => (
        <div key={project.id}>
          <h3>{project.title}</h3>
          <p>{project.description}</p>
        </div>
      ))}
      
      <button
        onClick={() => createProjectMutation.mutate({
          title: '新项目',
          description: '项目描述',
          productType: 'tshirt',
          targetQuantity: 100,
          unitPrice: 99.00,
          deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          designFiles: [],
        })}
      >
        创建项目
      </button>
    </div>
  );
}
```

### 5. 错误处理

```typescript
import { ApiError } from '@fan-creator/api-client';

try {
  const result = await apiClient.users.getUserProfile('user_123');
} catch (error) {
  if (error instanceof ApiError) {
    console.log('错误代码:', error.code);
    console.log('错误信息:', error.message);
    console.log('HTTP状态码:', error.status);
    
    // 根据错误类型进行不同处理
    switch (error.code) {
      case 'USER_2001':
        console.log('用户不存在');
        break;
      case 'COMMON_1003':
        console.log('未授权，请重新登录');
        break;
      default:
        console.log('其他错误:', error.message);
    }
  }
}
```

### 6. 文件上传示例

```tsx
import React, { useState } from 'react';
import { useFanCreatorApi } from '@fan-creator/api-client';

function FileUpload() {
  const apiClient = useFanCreatorApi();
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadProgress(0);

    try {
      const result = await apiClient.files.uploadFile(file, {
        category: 'design',
        onProgress: (progress) => {
          setUploadProgress(progress);
        },
      });

      console.log('上传成功:', result);
    } catch (error) {
      console.error('上传失败:', error);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <input
        type="file"
        onChange={handleFileUpload}
        disabled={uploading}
      />
      {uploading && (
        <div>
          <div>上传进度: {uploadProgress}%</div>
          <progress value={uploadProgress} max={100} />
        </div>
      )}
    </div>
  );
}
```

## API 服务

### 用户服务 (users)

- `getUserProfile(userId)` - 获取用户资料
- `updateUserProfile(userId, data)` - 更新用户资料
- `getCreator(creatorId)` - 获取创作者详情
- `applyCreator(data)` - 申请成为创作者
- `followCreator(creatorId)` - 关注创作者
- `unfollowCreator(creatorId)` - 取消关注创作者
- `searchCreators(params)` - 搜索创作者

### 项目服务 (projects)

- `getProject(projectId)` - 获取项目详情
- `getProjects(params)` - 获取项目列表
- `createPresaleProject(data)` - 创建预售项目
- `createEventProject(data)` - 创建活动项目
- `updateProjectStatus(projectId, data)` - 更新项目状态
- `getProjectComments(projectId, params)` - 获取项目评论
- `likeProject(projectId)` - 点赞项目

### 订单服务 (orders)

- `getOrder(orderId)` - 获取订单详情
- `createOrder(data)` - 创建订单
- `payOrder(orderId, data)` - 支付订单
- `refundOrder(orderId, data)` - 申请退款
- `getElectronicTicket(orderId)` - 获取电子票
- `verifyTicket(ticketCode)` - 核销电子票

### 供应商服务 (suppliers)

- `getSupplier(supplierId)` - 获取供应商详情
- `getRecommendedSuppliers(data)` - 获取推荐供应商
- `createProductionOrder(data)` - 创建生产订单
- `createVenueBooking(data)` - 创建场地预订

### 分析服务 (analytics)

- `getCreatorReport(params)` - 获取创作者报告
- `getProjectAnalytics(params)` - 获取项目分析
- `getFanProfile(params)` - 获取粉丝画像
- `trackEvent(data)` - 记录用户行为事件

### 文件服务 (files)

- `uploadFile(file, options)` - 单文件上传
- `uploadFiles(files, options)` - 批量文件上传
- `getFile(fileId)` - 获取文件详情
- `deleteFile(fileId)` - 删除文件
- `getDownloadUrl(fileId)` - 获取下载链接

## 配置选项

```typescript
interface ApiClientConfig {
  baseURL: string;                    // API 基础 URL
  timeout?: number;                   // 请求超时时间（毫秒）
  retries?: number;                   // 重试次数
  retryDelay?: number;                // 重试延迟（毫秒）
  getAuthToken?: () => string | null; // 获取认证 token 的函数
  onAuthError?: () => void;           // 认证错误回调
  onError?: (error: ApiError) => void; // 全局错误处理回调
}
```

## 错误处理

所有 API 错误都会被转换为统一的 `ApiError` 格式：

```typescript
interface ApiError {
  code: string;        // 错误代码
  message: string;     // 错误信息
  details?: any;       // 详细错误信息
  status?: number;     // HTTP 状态码
  originalError?: any; // 原始错误对象
}
```

## 开发和测试

```bash
# 安装依赖
pnpm install

# 构建
pnpm build

# 运行测试
pnpm test

# 类型检查
pnpm type-check

# 代码检查
pnpm lint
```

## 许可证

MIT