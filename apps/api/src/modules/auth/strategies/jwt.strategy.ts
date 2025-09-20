import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(private readonly config: ConfigService) {
    const issuer = config.get('JWT_ISSUER') || 'fans-platform';
    const audience = config.get('JWT_AUDIENCE') || 'fans-platform-users';
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration:
        config.get('NODE_ENV') === 'development' && config.get('JWT_IGNORE_EXPIRATION') === 'true',
      secretOrKey:
        config.get('JWT_ACCESS_TOKEN_SECRET') || config.get('JWT_SECRET') || 'access-token-secret',
      issuer,
      audience,
      passReqToCallback: false,
    });
  }

  async validate(payload: any) {
    // Keep minimal: expose sub as userId
    return { userId: payload?.sub, ...payload };
  }
}
