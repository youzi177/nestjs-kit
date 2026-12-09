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

const envFilePath = [`.env.${process.env.NODE_ENV || `development`}`, '.env']; // 根据环境变量加载不同的配置文件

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
    // 配置校验
    ConfigModule.forRoot({
      isGlobal: true, // 全局配置
      envFilePath, // 加载不同的配置文件
      validationSchema: Joi.object({
        // 运行环境：只能是 development 或 production，默认 development
        NODE_ENV: Joi.string().valid('development', 'production').default('development'),
        // 数据库主机：必填
        DB_HOST: Joi.string().required(),
        // 数据库端口：只能是 3306（MySQL）或 5432（PostgreSQL），默认 3306
        DB_PORT: Joi.number().valid(3306, 5432).default(3306),
        // 数据库用户名：必填
        DB_USER: Joi.string().required(),
        // 数据库名称：必填
        DB_DATABASE: Joi.string().required(),
        // 数据库密码：必填
        DB_PASSWORD: Joi.string().required(),
        // 数据库同步
        DB_SYNC: Joi.boolean().default(true),
        // 日志文件记录
        LOG_ON: Joi.boolean().default(true),
      }),
    }),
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
