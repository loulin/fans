import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { HealthModule } from '../health/health.module';
import { MonitoringService } from './monitoring.service';

@Module({
  imports: [ScheduleModule.forRoot(), HealthModule],
  providers: [MonitoringService],
  exports: [MonitoringService],
})
export class MonitoringModule {}
