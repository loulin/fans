import { SetMetadata } from '@nestjs/common';

export const CACHE_KEY_METADATA = 'cache_key';
export const CACHE_TTL_METADATA = 'cache_ttl';

/**
 * Cache decorator for method-level caching
 * @param key Cache key template (supports parameter interpolation)
 * @param ttl Time to live in seconds (optional)
 */
export const Cache = (key: string, ttl?: number) => {
  return (target: any, propertyKey: string, descriptor: PropertyDescriptor) => {
    SetMetadata(CACHE_KEY_METADATA, key)(target, propertyKey, descriptor);
    if (ttl) {
      SetMetadata(CACHE_TTL_METADATA, ttl)(target, propertyKey, descriptor);
    }
    return descriptor;
  };
};

/**
 * Cache eviction decorator for method-level cache invalidation
 * @param patterns Array of cache key patterns to evict
 */
export const CacheEvict = (patterns: string[]) => {
  return SetMetadata('cache_evict_patterns', patterns);
};
