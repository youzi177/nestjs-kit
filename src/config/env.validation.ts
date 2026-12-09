import Joi from 'joi';

// 环境变量校验
export const envValidationSchema = Joi.object({
  // 运行环境
  NODE_ENV: Joi.string().valid('development', 'production').default('development'),

  // 数据库配置
  DB_HOST: Joi.string().required(),
  DB_PORT: Joi.number().valid(3306, 5432).default(3306),
  DB_USER: Joi.string().required(),
  DB_DATABASE: Joi.string().required(),
  DB_PASSWORD: Joi.string().required(),
  DB_SYNC: Joi.boolean().default(false),

  // 日志配置
  LOG_ON: Joi.boolean().default(true),
});
// 备份
//  ConfigModule.forRoot({
//     isGlobal: true, // 全局配置
//     envFilePath, // 加载不同的配置文件
//     validationSchema: Joi.object({
//       // 运行环境：只能是 development 或 production，默认 development
//       NODE_ENV: Joi.string().valid('development', 'production').default('development'),
//       // 数据库主机：必填
//       DB_HOST: Joi.string().required(),
//       // 数据库端口：只能是 3306（MySQL）或 5432（PostgreSQL），默认 3306
//       DB_PORT: Joi.number().valid(3306, 5432).default(3306),
//       // 数据库用户名：必填
//       DB_USER: Joi.string().required(),
//       // 数据库名称：必填
//       DB_DATABASE: Joi.string().required(),
//       // 数据库密码：必填
//       DB_PASSWORD: Joi.string().required(),
//       // 数据库同步
//       DB_SYNC: Joi.boolean().default(true),
//       // 日志文件记录
//       LOG_ON: Joi.boolean().default(true),
//     }),
//   }),
