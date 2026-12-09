import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { envValidationSchema } from './env.validation.js';

// 环境变量文件
const envFilePath = [`.env.${process.env.NODE_ENV || `development`}`, '.env']; // 根据环境变量加载不同的配置文件
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath,
      validationSchema: envValidationSchema,
    }),
  ],
})
export class AppConfigModule {}
