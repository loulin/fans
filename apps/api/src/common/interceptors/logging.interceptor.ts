import { Injectable, NestInterceptor, ExecutionContext, CallHandler, Logger } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Request, Response } from 'express';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LoggingInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    if (context.getType() === 'http') {
      return this.logHttpCall(context, next);
    }
    return next.handle();
  }

  private logHttpCall(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest<Request>();
    const response = context.switchToHttp().getResponse<Response>();
    const userAgent = request.get('user-agent') || '';
    const { ip, method, path: url } = request;

    const now = Date.now();
    const startTime = performance.now();

    return next.handle().pipe(
      tap({
        next: (data) => {
          const endTime = performance.now();
          const duration = Math.round(endTime - startTime);
          const { statusCode } = response;
          const contentLength = response.get('content-length') || 0;

          // Nginx-style access log format: IP - - [timestamp] "METHOD /path HTTP/1.1" status size "referer" "user-agent" response_time
          const timestamp = new Date().toISOString().replace('T', ' ').replace('Z', '');
          const logLine = `${ip} - - [${timestamp}] "${method} ${url}" ${statusCode} ${contentLength} "-" "${userAgent}" ${duration}ms`;

          if (statusCode >= 400) {
            this.logger.warn(logLine);
          } else {
            console.log(logLine);
          }
        },
        error: (error) => {
          const endTime = performance.now();
          const duration = Math.round(endTime - startTime);
          const { statusCode } = response;

          const timestamp = new Date().toISOString().replace('T', ' ').replace('Z', '');
          const logLine = `${ip} - - [${timestamp}] "${method} ${url}" ${statusCode || 500} 0 "-" "${userAgent}" ${duration}ms [ERROR: ${error.message}]`;

          this.logger.error(logLine);
        },
      }),
    );
  }
}
