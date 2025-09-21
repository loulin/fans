import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { User } from './entities/user.entity';
import { UserRoleEntity } from './entities/user-role.entity';
import { AuditLog } from './entities/audit-log.entity';
import { CreatorProfile } from './entities/creator-profile.entity';
import { CreatorApplication } from './entities/creator-application.entity';
import { RefreshToken } from './entities/refresh-token.entity';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';

@Module({
  imports: [
    MikroOrmModule.forFeature([
      User,
      UserRoleEntity,
      AuditLog,
      CreatorProfile,
      CreatorApplication,
      RefreshToken,
    ]),
  ],
  providers: [UsersService],
  controllers: [UsersController],
  exports: [MikroOrmModule, UsersService],
})
export class UsersModule {}
