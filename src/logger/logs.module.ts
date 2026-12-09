import { Module } from '@nestjs/common';
import { join } from 'node:path';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { LoggerModule } from 'nestjs-pino';
import { LogEnum } from '../config/config.enum.js';

// 日志文件滚动配置
const createRollOptions = (filename: string) => ({
  file: join(process.cwd(), 'logs', filename),
  frequency: 'daily',
  size: '10m',
  mkdir: true,
  // 文件名添加日期
  dateFormat: 'yyyy-MM-dd',
});

@Module({
  imports: [
    LoggerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const isDev = process.env.NODE_ENV === 'development';
        // 日志输出目标
        const fileTargets = [
          {
            target: 'pino-roll',
            level: 'trace',
            options: createRollOptions('application'),
          },
          {
            target: 'pino-roll',
            level: 'warn',
            options: createRollOptions('error'),
          },
        ];
        // 控制台日志目标
        const consoleTargets = isDev
          ? [
              {
                target: 'pino-pretty',
                level: 'trace',
                options: {
                  colorize: true,
                  singleLine: true,
                  translateTime: 'SYS:yyyy-mm-dd HH:MM:ss',
                },
              },
            ]
          : [
              {
                target: 'pino/file',
                level: 'trace',
                options: {
                  destination: 1, // 标准输出 stdout
                },
              },
            ];
        return {
          pinoHttp: {
            level: isDev ? 'debug' : 'info', // 日志级别
            // 自动记录 HTTP 请求
            autoLogging: true,
            // 敏感字段脱敏
            redact: {
              paths: ['req.headers.authorization', 'req.headers.cookie', 'password', 'token'],
              censor: '[REDACTED]',
            },
            transport: {
              targets: [...consoleTargets, ...(configService.get(LogEnum.LOG_ON) ? fileTargets : [])],
              dedupe: false,
            },
          },
        };
      },
    }),
  ],
})
export class LogsModule {}
