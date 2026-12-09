import { Module } from '@nestjs/common';
import { UsersModule } from './users/users.module.js';
import { LogsModule } from './logger/logs.module.js';
import { APP_FILTER } from '@nestjs/core';
import { HttpExceptionFilter } from './filters/http-exception.filter.js';
import { DatabaseExceptionFilter } from './filters/database-exception.filter.js';
import { DatabaseModule } from './database/database.module.js';
import { AppConfigModule } from './config/config.module.js';
import { WebSocketModule } from './websocket/websocket.module.js';

@Module({
  imports: [
    UsersModule,
    AppConfigModule, // 配置校验
    DatabaseModule, // 数据库连接
    LogsModule, //pino日志
    WebSocketModule,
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
