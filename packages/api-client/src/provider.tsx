import React, { createContext, useContext, ReactNode } from 'react';
import { FanCreatorApiClient } from './client';
import { ApiClientConfig } from './core/client';

// Context 类型定义
interface FanCreatorApiContextType {
  client: FanCreatorApiClient;
}

// 创建 Context
const FanCreatorApiContext = createContext<FanCreatorApiContextType | null>(null);

// Provider Props
interface FanCreatorApiProviderProps {
  client?: FanCreatorApiClient;
  config?: ApiClientConfig;
  children: ReactNode;
}

/**
 * API 客户端 Context Provider
 * 为整个应用提供 API 客户端实例
 */
export const FanCreatorApiProvider: React.FC<FanCreatorApiProviderProps> = ({
  client,
  config,
  children,
}) => {
  // 如果没有传入 client，则根据 config 创建一个
  const apiClient = React.useMemo(() => {
    if (client) {
      return client;
    }
    
    if (config) {
      return new FanCreatorApiClient(config);
    }
    
    throw new Error('FanCreatorApiProvider requires either client or config prop');
  }, [client, config]);

  const contextValue = React.useMemo(() => ({
    client: apiClient,
  }), [apiClient]);

  return (
    <FanCreatorApiContext.Provider value={contextValue}>
      {children}
    </FanCreatorApiContext.Provider>
  );
};

/**
 * Hook 用于获取 API 客户端 Context
 */
export const useFanCreatorApiContext = (): FanCreatorApiContextType => {
  const context = useContext(FanCreatorApiContext);
  
  if (!context) {
    throw new Error(
      'useFanCreatorApiContext must be used within a FanCreatorApiProvider'
    );
  }
  
  return context;
};

/**
 * Hook 用于获取 API 客户端实例
 * 优先使用 Context 中的实例，否则抛出错误
 */
export const useFanCreatorApi = (): FanCreatorApiClient => {
  try {
    const { client } = useFanCreatorApiContext();
    return client;
  } catch (error) {
    throw new Error(
      'useFanCreatorApi must be used within a FanCreatorApiProvider. ' +
      'Please wrap your component tree with <FanCreatorApiProvider>.'
    );
  }
};

/**
 * Hook 用于获取所有 React Query hooks
 * 这是使用 API 客户端 hooks 的推荐方式
 */
export const useFanCreatorApiHooks = () => {
  const client = useFanCreatorApi();
  return client.getHooks();
};