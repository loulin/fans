import {
  Injectable, NestInterceptor, ExecutionContext, CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface Response<T> {
  data: T;
}

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, Response<T>> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<Response<T>> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();

    return next.handle().pipe(
      map((data) => {
        // 对于健康检查、版本信息等特殊端点，直接返回原始数据
        if (this.shouldSkipTransform(request.path)) {
          return data;
        }

        // 对于成功的响应（2xx状态码），直接返回数据
        if (response.statusCode >= 200 && response.statusCode < 300) {
          return data;
        }

        // 其他情况也直接返回数据（错误处理由ExceptionFilter负责）
        return data;
      }),
    );
  }

  private shouldSkipTransform(path: string): boolean {
    const skipPaths = ['/api/v1/health', '/api/v1/version', '/api/v1/', '/health', '/version', '/'];

    return skipPaths.includes(path) || path.includes('/docs');
  }
}
