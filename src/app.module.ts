import { Module } from '@nestjs/common';

import { UsersModule } from './users/users.module.js';
import { ConfigModule, ConfigService } from '@nestjs/config';
import Joi from 'joi';
import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigEnum } from './enum/config.enum.js';
import { User } from './users/user.entity.js';
import { Profile } from './users/profile.entity.js';
import { Logs } from './logger/logs.entity.js';
import { Roles } from './roles/roles.entity.js';
import { LogsModule } from './logger/logs.module.js';
import { APP_FILTER } from '@nestjs/core';

import { UseFilters } from '@nestjs/common';
import { SubscribeMessage, WebSocketGateway, WsException } from '@nestjs/websockets';
import { WsAllExceptionsFilter } from './filters/ws-exception.filter.js';
import { HttpExceptionFilter } from './filters/http-exception.filter.js';
import { DatabaseExceptionFilter } from './filters/database-exception.filter.js';

const envFilePath = [`.env.${process.env.NODE_ENV || `development`}`, '.env']; // 根据环境变量加载不同的配置文件
const isDev = process.env.NODE_ENV === 'development';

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
        MYSQL_HOST: Joi.string().required(),
        // 数据库端口：只能是 3306（MySQL）或 5432（PostgreSQL），默认 3306
        MYSQL_PORT: Joi.number().valid(3306, 5432).default(3306),
        // 数据库用户名：必填
        MYSQL_USER: Joi.string().required(),
        // 数据库名称：必填
        MYSQL_DATABASE: Joi.string().required(),
        // 数据库密码：必填
        MYSQL_PASSWORD: Joi.string().required(),
        // 数据库同步
        DB_SYNC: Joi.boolean().default(true),
        // 日志文件记录
        LOG_ON: Joi.boolean().default(true),
      }),
    }),
    // 数据库连接
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule], //引入ConfigModule
      inject: [ConfigService], //注入ConfigService
      useFactory: (configService: ConfigService): TypeOrmModuleOptions =>
        ({
          type: configService.get(ConfigEnum.DB_TYPE, 'mysql'),
          //getOrThrow是必填，如果不存在会抛出异常，get则是可选不存在返回undefined，可以设置默认值get<number>(ConfigEnum.MYSQL_PORT, 3306)
          host: configService.getOrThrow<string>(ConfigEnum.MYSQL_HOST),
          port: configService.getOrThrow<number>(ConfigEnum.MYSQL_PORT),
          username: configService.getOrThrow<string>(ConfigEnum.MYSQL_USER),
          password: configService.getOrThrow<string>(ConfigEnum.MYSQL_PASSWORD),
          database: configService.getOrThrow<string>(ConfigEnum.MYSQL_DATABASE),
          // autoLoadEntities: true, // 需要在各个业务模块中注册实体TypeOrmModule.forFeature([Logs]),
          entities: [User, Profile, Logs, Roles],
          synchronize: configService.getOrThrow<boolean>(ConfigEnum.DB_SYNC), //同步本地的schema与数据库->初始化的时候使用
          logging: isDev ? ['error', 'warn'] : false, // 日志级别，开发环境记录错误日志，生产环境不记录
          maxQueryExecutionTime: 1000, // 慢查询超过 1 秒时记录
          // 数据库连接失败时无限重试
          retryAttempts: Infinity,
          retryDelay: 5000, //每次间隔 5 秒。
          // mysql2 驱动额外配置
          extra: {
            allowPublicKeyRetrieval: isDev,
            connectTimeout: 3000, // 连接超时时间
          },
        }) as TypeOrmModuleOptions,
    }),
    //pino日志
    LogsModule,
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
