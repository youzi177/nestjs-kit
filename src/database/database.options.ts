import type { TypeOrmModuleOptions } from '@nestjs/typeorm';
import type { DataSourceOptions } from 'typeorm';
import { DatabaseType } from './database.type.js';
import { ConfigEnum } from '../config/config.enum.js';

// 配置读取函数类型
type ConfigGetter = (key: ConfigEnum) => string | number | undefined;

// 判断是否为支持的数据库类型
function isDatabaseType(value: string): value is DatabaseType {
  return Object.values(DatabaseType).some((type) => type === value);
}

// 获取数据库默认端口
function getDefaultPort(type: DatabaseType): number {
  switch (type) {
    case DatabaseType.MYSQL:
    case DatabaseType.MARIADB:
      return 3306;

    case DatabaseType.POSTGRES:
      return 5432;

    case DatabaseType.COCKROACHDB:
      return 26257;

    case DatabaseType.MSSQL:
      return 1433;

    default:
      throw new Error(`Unsupported database type: ${type}`);
  }
}

// 创建基础数据库配置（内部使用）
function createBaseDatabaseOptions(get: ConfigGetter): DataSourceOptions {
  // 获取必填配置
  const required = (key: ConfigEnum): string => {
    const value = get(key);

    if (value === undefined || value === '') {
      throw new Error(`Missing environment variable: ${key}`);
    }

    return String(value);
  };

  // 数据库类型
  const dbType = required(ConfigEnum.DB_TYPE);

  if (!isDatabaseType(dbType)) {
    throw new Error(`Unsupported database type: ${dbType}`);
  }

  // 数据库端口
  const port = Number(get(ConfigEnum.DB_PORT) ?? getDefaultPort(dbType));

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('Invalid DB_PORT');
  }

  // 公共连接参数
  const commonOptions = {
    host: required(ConfigEnum.DB_HOST),
    port,
    username: required(ConfigEnum.DB_USER),
    password: required(ConfigEnum.DB_PASSWORD),
    database: required(ConfigEnum.DB_DATABASE),
    synchronize: false,
  };

  // 根据数据库类型创建配置
  switch (dbType) {
    case DatabaseType.MYSQL:
      return {
        type: DatabaseType.MYSQL,
        ...commonOptions,
      };

    case DatabaseType.MARIADB:
      return {
        type: DatabaseType.MARIADB,
        ...commonOptions,
      };

    case DatabaseType.POSTGRES:
      return {
        type: DatabaseType.POSTGRES,
        ...commonOptions,
      };

    case DatabaseType.COCKROACHDB:
      return {
        type: DatabaseType.COCKROACHDB,
        ...commonOptions,
        // 是否启用时光旅行查询
        timeTravelQueries: false,
      };

    case DatabaseType.MSSQL:
      return {
        type: DatabaseType.MSSQL,
        ...commonOptions,
      };
  }
}

// 创建 NestJS 数据库配置
export function createNestDatabaseOptions(get: ConfigGetter): TypeOrmModuleOptions {
  return {
    ...createBaseDatabaseOptions(get),
    // NestJS 自动加载实体
    autoLoadEntities: true,
  };
}

// 创建 TypeORM CLI 数据库配置
export function createCliDatabaseOptions(get: ConfigGetter): DataSourceOptions {
  return createBaseDatabaseOptions(get);
}
