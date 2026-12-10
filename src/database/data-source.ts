import { resolve } from 'node:path';
import { config as loadEnv } from 'dotenv';
import { DataSource } from 'typeorm';
import { createCliDatabaseOptions } from './database.options.js';
// 获取运行环境，默认 development
const nodeEnv = process.env.NODE_ENV ?? 'development';

// 校验运行环境
if (!['development', 'production'].includes(nodeEnv)) {
  throw new Error(`Invalid NODE_ENV: ${nodeEnv}`);
}

// 先加载环境专属配置
loadEnv({
  path: resolve(process.cwd(), `.env.${nodeEnv}`),
});

// 再加载公共配置
loadEnv({
  path: resolve(process.cwd(), '.env'),
});

// 判断当前运行的是 TypeScript 源码还是编译后的 JavaScript
const isTypeScript = import.meta.url.endsWith('.ts');

// 根据文件类型确定目录和扩展名
const sourceDirectory = isTypeScript ? 'src' : 'dist';
const extension = isTypeScript ? 'ts' : 'js';

// 创建 TypeORM DataSource
export default new DataSource({
  // 公共数据库配置
  ...createCliDatabaseOptions((key) => process.env[key]),

  // 实体文件
  entities: [resolve(process.cwd(), `${sourceDirectory}/**/*.entity.${extension}`)],

  // 迁移文件
  migrations: [resolve(process.cwd(), `${sourceDirectory}/database/migrations/*.${extension}`)],

  // 迁移记录表名称
  migrationsTableName: 'migrations',

  // 不自动执行迁移
  migrationsRun: false,
});
