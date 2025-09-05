import { Module, Global } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { RedisService } from './redis.service';
import { RedisHealthCheckService } from './redis-health-check.service';

@Global()
@Module({
  imports: [ConfigModule],
  providers: [RedisService, RedisHealthCheckService],
  exports: [RedisService, RedisHealthCheckService],
})
export class RedisModule {}
