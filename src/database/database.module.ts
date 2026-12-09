import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { createNestDatabaseOptions } from './database.options.js';
import { User } from '../users/user.entity.js';
import { Profile } from '../users/profile.entity.js';
import { Logs } from '../logger/logs.entity.js';
import { Roles } from '../roles/roles.entity.js';
import { ConfigEnum } from '../config/config.enum.js';

const isDev = process.env.NODE_ENV === 'development';

@Module({
  imports: [
    // TypeORM 数据库连接
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        // 公共数据库配置
        ...createNestDatabaseOptions((key) => config.get<string | number>(key)),
        // autoLoadEntities: true, // 需要在各个业务模块中注册实体TypeOrmModule.forFeature([Logs]),
        entities: [User, Profile, Logs, Roles],
        synchronize: config.getOrThrow<boolean>(ConfigEnum.DB_SYNC), //同步本地的schema与数据库->初始化的时候使用
        logging: isDev ? ['error', 'warn'] : false, // 日志级别，开发环境记录错误日志，生产环境不记录
        maxQueryExecutionTime: 1000, // 慢查询超过 1 秒时记录
        // 数据库连接失败时无限重试
        retryAttempts: Infinity,
        retryDelay: 5000, //每次间隔 5 秒。
        extra: {
          allowPublicKeyRetrieval: isDev,
          connectTimeout: 3000, // 连接超时时间
        },
      }),
    }),
  ],
})
export class DatabaseModule {}
// 备份
// 数据库连接
// TypeOrmModule.forRootAsync({
//   imports: [ConfigModule], //引入ConfigModule
//   inject: [ConfigService], //注入ConfigService
//   useFactory: (configService: ConfigService): TypeOrmModuleOptions =>
//     ({
//       type: configService.get(ConfigEnum.DB_TYPE, 'mysql'),
//       //getOrThrow是必填，如果不存在会抛出异常，get则是可选不存在返回undefined，可以设置默认值get<number>(ConfigEnum.MYSQL_PORT, 3306)
//       host: configService.getOrThrow<string>(ConfigEnum.MYSQL_HOST),
//       port: configService.getOrThrow<number>(ConfigEnum.MYSQL_PORT),
//       username: configService.getOrThrow<string>(ConfigEnum.MYSQL_USER),
//       password: configService.getOrThrow<string>(ConfigEnum.MYSQL_PASSWORD),
//       database: configService.getOrThrow<string>(ConfigEnum.MYSQL_DATABASE),
//       // autoLoadEntities: true, // 需要在各个业务模块中注册实体TypeOrmModule.forFeature([Logs]),
//       entities: [User, Profile, Logs, Roles],
//       synchronize: configService.getOrThrow<boolean>(ConfigEnum.DB_SYNC), //同步本地的schema与数据库->初始化的时候使用
//       logging: isDev ? ['error', 'warn'] : false, // 日志级别，开发环境记录错误日志，生产环境不记录
//       maxQueryExecutionTime: 1000, // 慢查询超过 1 秒时记录
//       // 数据库连接失败时无限重试
//       retryAttempts: Infinity,
//       retryDelay: 5000, //每次间隔 5 秒。
//       // mysql2 驱动额外配置
//       extra: {
//         allowPublicKeyRetrieval: isDev,
//         connectTimeout: 3000, // 连接超时时间
//       },
//     }) as TypeOrmModuleOptions,
// }),
