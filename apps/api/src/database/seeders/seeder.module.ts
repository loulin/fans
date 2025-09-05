import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { ConfigModule } from '@nestjs/config';
import { User } from '../../modules/users/entities/user.entity';
import { UserSeederService } from './user-seeder.service';
import { DatabaseModule } from '../database.module';

@Module({
  imports: [ConfigModule, DatabaseModule, MikroOrmModule.forFeature([User])],
  providers: [UserSeederService],
  exports: [UserSeederService],
})
export class SeederModule {}
