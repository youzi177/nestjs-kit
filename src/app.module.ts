import { Module } from '@nestjs/common';

import { UsersModule } from './users/users.module.js';
import { ConfigModule } from '@nestjs/config';
import Joi from 'joi';

const envFilePath = [`.env.${process.env.NODE_ENV || `development`}`, '.env']; // 根据环境变量加载不同的配置文件
// const isDev = process.env.NODE_ENV === 'development';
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
      }),
    }),
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
