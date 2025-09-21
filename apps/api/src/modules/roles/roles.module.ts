import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { RolesService } from './roles.service';
import { RolesController } from './roles.controller';
import { CreatorApplication } from '../users/entities/creator-application.entity';
import { User } from '../users/entities/user.entity';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [MikroOrmModule.forFeature([CreatorApplication, User]), UsersModule],
  providers: [RolesService],
  controllers: [RolesController],
})
export class RolesModule {}
