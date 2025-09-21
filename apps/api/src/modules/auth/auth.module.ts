import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { PassportModule } from '@nestjs/passport';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { User } from '../users/entities/user.entity';
import { AuthIdentity } from '../users/entities/auth-identity.entity';
import { UserRoleEntity } from '../users/entities/user-role.entity';
import { RefreshToken } from '../users/entities/refresh-token.entity';
import { AuditLog } from '../users/entities/audit-log.entity';
import { JwtStrategy } from './strategies/jwt.strategy';
import { CreatorProfile } from '../users/entities/creator-profile.entity';

@Module({
  imports: [
    ConfigModule,
    PassportModule.register({ defaultStrategy: 'jwt' }),
    MikroOrmModule.forFeature([
      User,
      AuthIdentity,
      UserRoleEntity,
      RefreshToken,
      AuditLog,
      CreatorProfile,
    ]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (cfg: ConfigService) => ({
        secret:
          cfg.get('JWT_ACCESS_TOKEN_SECRET') || cfg.get('JWT_SECRET') || 'access-token-secret',
        signOptions: { issuer: cfg.get('JWT_ISSUER') || 'fans-platform' },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
  exports: [AuthService],
})
export class AuthModule {}
