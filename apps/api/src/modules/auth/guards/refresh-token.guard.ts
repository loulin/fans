import {
  CanActivate, ExecutionContext, Injectable, UnauthorizedException,
} from '@nestjs/common';

@Injectable()
export class RefreshTokenGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    const headerToken = req.headers['x-refresh-token'] as string | undefined;
    const bodyToken = req.body?.refreshToken as string | undefined;
    const token = headerToken || bodyToken;
    if (!token) {
      throw new UnauthorizedException({
        code: 'MISSING_REFRESH_TOKEN',
        message: 'Missing refresh token',
      });
    }
    req.refreshToken = token;
    return true;
  }
}
