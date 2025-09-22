import {
  Injectable, NestInterceptor, ExecutionContext, CallHandler, Logger,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';
import type { Request } from 'express';
import { RedisService } from '../redis/redis.service';
import { CACHE_KEY_METADATA, CACHE_TTL_METADATA } from '../decorators/cache.decorator';

@Injectable()
export class CacheInterceptor implements NestInterceptor {
  private readonly logger = new Logger(CacheInterceptor.name);

  constructor(
    private readonly redisService: RedisService,
    private readonly reflector: Reflector,
  ) {}

  async intercept(context: ExecutionContext, next: CallHandler): Promise<Observable<any>> {
    const cacheKey = this.reflector.get<string>(CACHE_KEY_METADATA, context.getHandler());
    const cacheTtl = this.reflector.get<number>(CACHE_TTL_METADATA, context.getHandler());

    if (!cacheKey) {
      return next.handle();
    }

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const actualCacheKey = this.interpolateCacheKey(cacheKey, request);

    try {
      // Try to get cached result
      const cachedResult = await this.redisService.get(actualCacheKey);
      if (cachedResult !== null) {
        return of(cachedResult);
      }

      // If no cached result, execute method and cache the result
      return next.handle().pipe(
        tap(async (result) => {
          if (result !== null && result !== undefined) {
            await this.redisService.set(actualCacheKey, result, cacheTtl);
          }
        }),
      );
    } catch (error) {
      // If cache fails, continue with method execution
      this.logger.warn('Cache interceptor error', error instanceof Error ? error.stack : error);
      return next.handle();
    }
  }

  private interpolateCacheKey(template: string, request: AuthenticatedRequest): string {
    let key = template;

    // Replace common patterns
    key = key.replace(':userId', request.user?.id?.toString() || 'anonymous');
    key = key.replace(':method', request.method);
    key = key.replace(':path', request.path);

    // Replace URL parameters
    if (request.params) {
      Object.entries(request.params).forEach(([param, value]) => {
        key = key.replace(`:${param}`, String(value));
      });
    }

    // Replace query parameters
    if (request.query) {
      Object.entries(request.query).forEach(([param, value]) => {
        key = key.replace(`{${param}}`, String(value));
      });
    }

    return key;
  }
}
type AuthenticatedRequest = Request & {
  user?: {
    id?: string | number;
  };
};
