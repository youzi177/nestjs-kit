import { ArgumentsHost, Catch, Injectable, Logger } from '@nestjs/common';

import { BaseWsExceptionFilter, WsException } from '@nestjs/websockets';

@Catch()
@Injectable()
export class WsAllExceptionsFilter extends BaseWsExceptionFilter {
  private readonly logger = new Logger(WsAllExceptionsFilter.name);

  constructor() {
    // 不向客户端返回原始请求数据
    super({ includeCause: false });
  }

  override catch(exception: unknown, host: ArgumentsHost): void {
    const pattern = host.switchToWs().getPattern();

    if (exception instanceof WsException) {
      // 处理主动抛出的 WebSocket 异常
      const rawError = exception.getError();

      const message = typeof rawError === 'string' ? rawError : 'WebSocket request failed';

      this.logger.warn(
        `WebSocket request rejected: ${JSON.stringify({
          pattern,
          message,
        })}`,
      );

      super.catch(new WsException(message), host);
      return;
    }

    // 处理未知异常
    const err = exception instanceof Error ? exception : new Error(String(exception));

    this.logger.error('Unhandled WebSocket exception', err.stack);

    // 不向客户端暴露内部异常
    super.catch(new WsException('Internal server error'), host);
  }
}
