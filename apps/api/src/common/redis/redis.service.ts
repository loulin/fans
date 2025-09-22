import {
  Injectable, Logger, OnModuleInit, OnModuleDestroy,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Keyv from 'keyv';
import KeyvRedis from '@keyv/redis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);

  private sessionStore: Keyv;

  private cacheStore: Keyv;

  constructor(private configService: ConfigService) {}

  async onModuleInit() {
    await this.initializeStores();
  }

  async onModuleDestroy() {
    await this.disconnectStores();
  }

  private async initializeStores() {
    const redisConfig = this.configService.get('redis');

    try {
      // Session store (DB 0)
      const sessionUri = redisConfig.password
        ? `redis://:${redisConfig.password}@${redisConfig.host}:${redisConfig.port}/${redisConfig.databases.session}`
        : `redis://${redisConfig.host}:${redisConfig.port}/${redisConfig.databases.session}`;

      const sessionRedis = new KeyvRedis(sessionUri);

      this.sessionStore = new Keyv({
        store: sessionRedis,
        ttl: redisConfig.session.ttl * 1000, // Convert to milliseconds
        namespace: redisConfig.keyPrefixes.userSession,
      });

      // Cache store (DB 1)
      const cacheUri = redisConfig.password
        ? `redis://:${redisConfig.password}@${redisConfig.host}:${redisConfig.port}/${redisConfig.databases.cache}`
        : `redis://${redisConfig.host}:${redisConfig.port}/${redisConfig.databases.cache}`;

      const cacheRedis = new KeyvRedis(cacheUri);

      this.cacheStore = new Keyv({
        store: cacheRedis,
        ttl: redisConfig.cache.ttl * 1000, // Convert to milliseconds
        namespace: redisConfig.keyPrefixes.cache,
      });

      this.logger.log('Redis stores initialized successfully');
    } catch (error) {
      this.logger.error('Failed to initialize Redis stores:', error);
      throw error;
    }
  }

  private async disconnectStores() {
    try {
      await this.sessionStore?.disconnect?.();
      await this.cacheStore?.disconnect?.();
      this.logger.log('Redis stores disconnected');
    } catch (error) {
      this.logger.error('Error disconnecting Redis stores:', error);
    }
  }

  // === Session Management ===

  async setSession(sessionId: string, sessionData: any, ttl?: number): Promise<void> {
    try {
      const customTtl = ttl ? ttl * 1000 : undefined;
      await this.sessionStore.set(sessionId, sessionData, customTtl);
      this.logger.debug(`Session set for ${sessionId}`);
    } catch (error) {
      this.logger.error(`Failed to set session ${sessionId}:`, error);
      throw error;
    }
  }

  async getSession<T = any>(sessionId: string): Promise<T | null> {
    try {
      const data = await this.sessionStore.get(sessionId);
      return data || null;
    } catch (error) {
      this.logger.error(`Failed to get session ${sessionId}:`, error);
      return null;
    }
  }

  async deleteSession(sessionId: string): Promise<boolean> {
    try {
      const result = await this.sessionStore.delete(sessionId);
      this.logger.debug(`Session deleted for ${sessionId}`);
      return result;
    } catch (error) {
      this.logger.error(`Failed to delete session ${sessionId}:`, error);
      return false;
    }
  }

  async refreshSession(sessionId: string, ttl?: number): Promise<boolean> {
    try {
      const data = await this.getSession(sessionId);
      if (!data) return false;

      await this.setSession(sessionId, data, ttl);
      return true;
    } catch (error) {
      this.logger.error(`Failed to refresh session ${sessionId}:`, error);
      return false;
    }
  }

  // === Cache Management ===

  async set(key: string, value: any, ttl?: number): Promise<void> {
    try {
      const customTtl = ttl ? ttl * 1000 : undefined;
      await this.cacheStore.set(key, value, customTtl);
      this.logger.debug(`Cache set for ${key}`);
    } catch (error) {
      this.logger.error(`Failed to set cache ${key}:`, error);
      throw error;
    }
  }

  async get<T = any>(key: string): Promise<T | null> {
    try {
      const data = await this.cacheStore.get(key);
      return data || null;
    } catch (error) {
      this.logger.error(`Failed to get cache ${key}:`, error);
      return null;
    }
  }

  async delete(key: string): Promise<boolean> {
    try {
      const result = await this.cacheStore.delete(key);
      this.logger.debug(`Cache deleted for ${key}`);
      return result;
    } catch (error) {
      this.logger.error(`Failed to delete cache ${key}:`, error);
      return false;
    }
  }

  async has(key: string): Promise<boolean> {
    try {
      const data = await this.cacheStore.get(key);
      return data !== undefined;
    } catch (error) {
      this.logger.error(`Failed to check cache ${key}:`, error);
      return false;
    }
  }

  async clear(): Promise<void> {
    try {
      await this.cacheStore.clear();
      this.logger.debug('Cache cleared');
    } catch (error) {
      this.logger.error('Failed to clear cache:', error);
      throw error;
    }
  }

  // === Rate Limiting ===

  async incrementRateLimit(
    identifier: string,
    limit: number,
    window: number,
  ): Promise<{ count: number; remaining: number; resetTime: number }> {
    const key = `rate_limit:${identifier}`;

    try {
      let count = (await this.cacheStore.get(key)) || 0;
      count += 1;

      await this.cacheStore.set(key, count, window * 1000);

      const remaining = Math.max(0, limit - count);
      const resetTime = Date.now() + window * 1000;

      return { count, remaining, resetTime };
    } catch (error) {
      this.logger.error(`Failed to increment rate limit for ${identifier}:`, error);
      throw error;
    }
  }

  // === Temporary Data Storage ===

  async setTempData(key: string, value: any, ttl: number = 300): Promise<void> {
    const tempKey = `temp:${key}`;
    await this.set(tempKey, value, ttl);
  }

  async getTempData<T = any>(key: string): Promise<T | null> {
    const tempKey = `temp:${key}`;
    return await this.get<T>(tempKey);
  }

  async deleteTempData(key: string): Promise<boolean> {
    const tempKey = `temp:${key}`;
    return await this.delete(tempKey);
  }

  // === Health Check ===

  async ping(): Promise<boolean> {
    try {
      const testKey = 'health_check';
      await this.cacheStore.set(testKey, 'ping', 1000);
      const result = await this.cacheStore.get(testKey);
      await this.cacheStore.delete(testKey);
      return result === 'ping';
    } catch (error) {
      this.logger.error('Redis ping failed:', error);
      return false;
    }
  }

  async getMetrics(): Promise<any> {
    try {
      // Since keyv doesn't expose direct Redis metrics,
      // we'll return basic connectivity status
      const isHealthy = await this.ping();

      return {
        status: isHealthy ? 'healthy' : 'unhealthy',
        connection: isHealthy,
        sessionStore: this.sessionStore ? 'connected' : 'disconnected',
        cacheStore: this.cacheStore ? 'connected' : 'disconnected',
      };
    } catch (error) {
      this.logger.error('Failed to get Redis metrics:', error);
      return { error: error.message };
    }
  }
}
