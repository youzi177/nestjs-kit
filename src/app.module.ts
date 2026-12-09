import { Module } from '@nestjs/common';
import { UsersModule } from './users/users.module.js';
import { ConfigModule } from '@nestjs/config';
import Joi from 'joi';
import { LogsModule } from './logger/logs.module.js';
import { APP_FILTER } from '@nestjs/core';
import { UseFilters } from '@nestjs/common';
import { SubscribeMessage, WebSocketGateway, WsException } from '@nestjs/websockets';
import { WsAllExceptionsFilter } from './filters/ws-exception.filter.js';
import { HttpExceptionFilter } from './filters/http-exception.filter.js';
import { DatabaseExceptionFilter } from './filters/database-exception.filter.js';
import { DatabaseModule } from './database/database.module.js';
import { AppConfigModule } from './config/config.module.js';



// 定义 WebSocket 网关
@WebSocketGateway({
  // 指定 WebSocket 命名空间
  // 客户端需要连接 /events 命名空间
  namespace: '/events',
})
// 为当前 Gateway 注册异常过滤器
// 该过滤器会处理当前 Gateway 中未处理的 WebSocket 异常
// 使用类注册，NestJS 会自动注入 PinoLogger 等依赖
@UseFilters(WsAllExceptionsFilter)
export class EventsGateway {
  // 监听客户端发送的 message 事件
  @SubscribeMessage('message')
  handleMessage() {
    // 主动抛出 WebSocket 异常
    // 异常会交给 WsAllExceptionsFilter 处理
    throw new WsException('Invalid message');
  }
}
@Module({
  imports: [
    UsersModule,
    AppConfigModule, // 配置校验
    DatabaseModule, // 数据库连接
    LogsModule, //pino日志
  ],
  controllers: [],
  providers: [
    // 先注册兜底过滤器
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
    // 再注册特定异常过滤器
    {
      provide: APP_FILTER,
      useClass: DatabaseExceptionFilter,
    },
  ],
})
export class AppModule {}
