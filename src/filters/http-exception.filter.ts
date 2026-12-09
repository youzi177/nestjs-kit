import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Injectable, Logger } from '@nestjs/common';

import { HttpAdapterHost } from '@nestjs/core';

@Catch()
@Injectable()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  constructor(private readonly adapterHost: HttpAdapterHost) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const { httpAdapter } = this.adapterHost;

    const ctx = host.switchToHttp();

    const request = ctx.getRequest();
    const response = ctx.getResponse();

    const statusCode = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;

    const method = httpAdapter.getRequestMethod(request);

    const path = httpAdapter.getRequestUrl(request);

    const exceptionResponse = exception instanceof HttpException ? exception.getResponse() : 'Internal server error';
    const message =
      typeof exceptionResponse === 'string'
        ? exceptionResponse
        : ((exceptionResponse as { message?: string | string[] }).message ?? 'Internal server error');

    // 记录异常日志
    if (statusCode >= 500) {
      const error = exception instanceof Error ? exception : new Error(String(exception));

      this.logger.error(`${method} ${path} ${statusCode}: ${error.message}`, error.stack);
    } else {
      this.logger.warn(`${method} ${path} ${statusCode}`);
    }

    // 返回统一错误响应
    httpAdapter.reply(
      response,
      {
        code: statusCode,
        message,
        timestamp: new Date().toISOString(),
        path,
        method,
      },
      statusCode,
    );
  }
}
