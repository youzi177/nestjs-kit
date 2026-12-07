import { Module } from '@nestjs/common';

import { UsersModule } from './users/users.module.js';
import { ConfigModule, ConfigService } from '@nestjs/config';
import Joi from 'joi';
import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigEnum } from './enum/config.enum.js';
// import { User } from './entities/User.js';
// import { Profile } from './entities/Profile.js';
// import { Logs } from './entities/Logs.js';
// import { Roles } from './entities/Roles.js';
import { User } from './users/user.entity.js';
import { Profile } from './users/profile.entity.js';
import { Logs } from './logs/logs.entity.js';
import { Roles } from './roles/roles.entity.js';

const envFilePath = [`.env.${process.env.NODE_ENV || `development`}`, '.env']; // 根据环境变量加载不同的配置文件
console.log('🚀 ~ envFilePath:', envFilePath);
const isDev = process.env.NODE_ENV === 'development';

// const envFilePath = isDev ? '.env.development' : '.env';

@Module({
  imports: [
    UsersModule,
    ConfigModule.forRoot({
      isGlobal: true, // 全局配置
      envFilePath, // 加载不同的配置文件
      validationSchema: Joi.object({
        // 运行环境：只能是 development 或 production，默认 development
        NODE_ENV: Joi.string()
          .valid('development', 'production')
          .default('development'),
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
      }),
    }),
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
          // logging: ['error'], // 日志级别
          logging: isDev,
          // mysql2 驱动额外配置
          extra: {
            allowPublicKeyRetrieval: isDev,
          },
        }) as TypeOrmModuleOptions,
    }),
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
