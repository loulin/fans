import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { ConfigModule } from '@nestjs/config';
import { User } from '../../modules/users/entities/user.entity';
import { AuthIdentity } from '../../modules/users/entities/auth-identity.entity';
import { UserRoleEntity } from '../../modules/users/entities/user-role.entity';
import { UserSeederService } from './user-seeder.service';
import { DatabaseModule } from '../database.module';

@Module({
  imports: [
    ConfigModule,
    DatabaseModule,
    MikroOrmModule.forFeature([User, AuthIdentity, UserRoleEntity]),
  ],
  providers: [UserSeederService],
  exports: [UserSeederService],
})
export class SeederModule {}
