import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ValidationError } from 'class-validator';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let code = 'INTERNAL_SERVER_ERROR';
    let details: any = null;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
        const responseObj = exceptionResponse as any;
        message = responseObj.message || message;
        code = responseObj.code || this.getErrorCodeFromStatus(status);
        details = responseObj.details || null;

        // 处理验证错误
        if (responseObj.message instanceof Array) {
          message = '数据验证失败';
          code = 'VALIDATION_FAILED';
          details = {
            errors: responseObj.message,
            field: responseObj.field || null,
          };
        }
      } else {
        message = exceptionResponse as string;
        code = this.getErrorCodeFromStatus(status);
      }
    } else if (exception instanceof Error) {
      message = exception.message;
      code = 'APPLICATION_ERROR';

      // 数据库错误处理
      if (exception.message.includes('duplicate key')) {
        status = HttpStatus.CONFLICT;
        message = '数据已存在';
        code = 'DUPLICATE_DATA';
      } else if (exception.message.includes('foreign key')) {
        status = HttpStatus.BAD_REQUEST;
        message = '关联数据不存在';
        code = 'FOREIGN_KEY_ERROR';
      } else if (exception.message.includes('not found')) {
        status = HttpStatus.NOT_FOUND;
        message = '资源不存在';
        code = 'RESOURCE_NOT_FOUND';
      }
    }

    // 记录错误日志
    const errorLog = {
      timestamp: new Date().toISOString(),
      path: request.url,
      method: request.method,
      statusCode: status,
      message,
      code,
      userAgent: request.get('user-agent') || '',
      ip: request.ip,
      details,
    };

    if (status >= 500) {
      this.logger.error(
        'Server Error',
        errorLog,
        exception instanceof Error ? exception.stack : '',
      );
    } else {
      this.logger.warn('Client Error', errorLog);
    }

    // 构建错误响应
    const errorResponse = {
      code,
      message,
      ...(details && { details }),
      ...(process.env.NODE_ENV === 'development' && {
        timestamp: new Date().toISOString(),
        path: request.url,
        method: request.method,
      }),
    };

    response.status(status).json(errorResponse);
  }

  private getErrorCodeFromStatus(status: number): string {
    const statusCodeMap: { [key: number]: string } = {
      400: 'BAD_REQUEST',
      401: 'UNAUTHORIZED',
      403: 'FORBIDDEN',
      404: 'NOT_FOUND',
      405: 'METHOD_NOT_ALLOWED',
      408: 'REQUEST_TIMEOUT',
      409: 'CONFLICT',
      410: 'GONE',
      411: 'LENGTH_REQUIRED',
      412: 'PRECONDITION_FAILED',
      413: 'PAYLOAD_TOO_LARGE',
      414: 'URI_TOO_LONG',
      415: 'UNSUPPORTED_MEDIA_TYPE',
      422: 'UNPROCESSABLE_ENTITY',
      429: 'TOO_MANY_REQUESTS',
      500: 'INTERNAL_SERVER_ERROR',
      501: 'NOT_IMPLEMENTED',
      502: 'BAD_GATEWAY',
      503: 'SERVICE_UNAVAILABLE',
      504: 'GATEWAY_TIMEOUT',
    };

    return statusCodeMap[status] || 'UNKNOWN_ERROR';
  }
}
