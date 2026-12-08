import { ArgumentsHost, Catch, ExceptionFilter, HttpStatus, Injectable, Logger } from '@nestjs/common';

import { HttpAdapterHost } from '@nestjs/core';
import { QueryFailedError } from 'typeorm';

// MySQL 驱动错误结构
interface MysqlDriverError {
  code?: string;
  errno?: number;
}

// MySQL 错误码映射
const MYSQL_ERROR_MAP: Record<string, { statusCode: number; message: string }> = {
  // 唯一索引冲突
  ER_DUP_ENTRY: {
    statusCode: HttpStatus.CONFLICT,
    message: 'Resource already exists',
  },

  // 外键关联记录不存在
  ER_NO_REFERENCED_ROW_2: {
    statusCode: HttpStatus.CONFLICT,
    message: 'Referenced resource does not exist',
  },

  // 删除或修改的记录仍被其他记录引用
  ER_ROW_IS_REFERENCED_2: {
    statusCode: HttpStatus.CONFLICT,
    message: 'Resource is referenced by another record',
  },
};

@Catch(QueryFailedError)
@Injectable()
export class DatabaseExceptionFilter implements ExceptionFilter<QueryFailedError> {
  private readonly logger = new Logger(DatabaseExceptionFilter.name);

  constructor(private readonly adapterHost: HttpAdapterHost) {}

  catch(exception: QueryFailedError, host: ArgumentsHost): void {
    const { httpAdapter } = this.adapterHost;
    const ctx = host.switchToHttp();

    const request = ctx.getRequest();
    const response = ctx.getResponse();

    const method = httpAdapter.getRequestMethod(request);
    const path = httpAdapter.getRequestUrl(request);

    // 获取 MySQL 驱动错误码
    const driverError = exception.driverError as MysqlDriverError | undefined;

    const errorCode = driverError?.code;

    // 匹配已知数据库错误
    const mappedError = errorCode ? MYSQL_ERROR_MAP[errorCode] : undefined;

    const statusCode = mappedError?.statusCode ?? HttpStatus.INTERNAL_SERVER_ERROR;

    const message = mappedError?.message ?? 'Database operation failed';

    // 日志上下文
    const logContext = {
      driverErrorCode: errorCode ?? 'UNKNOWN',
      driverErrorNumber: driverError?.errno,
      statusCode,
      method,
      path,
    };

    // 记录数据库异常日志
    if (statusCode >= HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error(
        `Database query failed: ${JSON.stringify({
          ...logContext,
          error: exception.message,
        })}`,
        exception.stack,
      );
    } else {
      this.logger.warn(`Database constraint violation: ${JSON.stringify(logContext)}`);
    }

    // 返回统一 HTTP 响应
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
