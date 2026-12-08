import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { Logger } from 'nestjs-pino';
// import { ConsoleLogger } from '@nestjs/common';
async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    // logger: false, //全局关闭打印日志
    // logger: ['error', 'warn'], //全局开启打印日志
    // logger: new ConsoleLogger({
    //   json: true,
    //   redact: ['password', 'authorization', 'user.token'],
    // }),
    bufferLogs: true, //缓冲日志，默认false
  });
  // 全局日志改为pino
   app.useLogger(app.get(Logger));
  // 全局路由前缀
  app.setGlobalPrefix('api/v1');

  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
