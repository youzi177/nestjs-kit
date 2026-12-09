import type { TypeOrmModuleOptions } from '@nestjs/typeorm';
import type { DataSourceOptions } from 'typeorm';

// 支持的数据库类型
type SupportedDatabaseType = 'mysql' | 'mariadb' | 'postgres' | 'cockroachdb' | 'mssql';

// 配置读取函数类型
type ConfigGetter = (key: string) => string | number | undefined;

// 获取数据库默认端口
function getDefaultPort(type: string): number {
  switch (type) {
    case 'mysql':
    case 'mariadb':
      return 3306;
    case 'postgres':
      return 5432;
    case 'cockroachdb':
      return 26257;
    case 'mssql':
      return 1433;
    default:
      throw new Error(`Unsupported database type: ${type}`);
  }
}

// 创建基础数据库配置（内部使用）
function createBaseDatabaseOptions(get: ConfigGetter): DataSourceOptions {
  // 获取必填配置
  const required = (key: string): string => {
    const value = get(key);
    if (value === undefined || value === '') {
      throw new Error(`Missing environment variable: ${key}`);
    }
    return String(value);
  };
  // 数据库类型
  const dbType = required('DB_TYPE');
  // 数据库端口
  const port = Number(get('DB_PORT') ?? getDefaultPort(dbType));
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('Invalid DB_PORT');
  }
  // 公共连接参数
  const commonOptions = {
    host: required('DB_HOST'),
    port,
    username: required('DB_USER'),
    password: required('DB_PASSWORD'),
    database: required('DB_DATABASE'),
    synchronize: false,
  };
  // 根据数据库类型创建配置
  switch (dbType as SupportedDatabaseType) {
    case 'mysql':
      return {
        type: 'mysql',
        ...commonOptions,
      };

    case 'mariadb':
      return {
        type: 'mariadb',
        ...commonOptions,
      };

    case 'postgres':
      return {
        type: 'postgres',
        ...commonOptions,
      };

    case 'cockroachdb':
      return {
        type: 'cockroachdb',
        ...commonOptions,
        // 是否启用时光旅行查询
        // timeTravelQueries 是 CockroachDB 专属配置，用于支持查询历史时间点的数据
        timeTravelQueries: false,
      };

    case 'mssql':
      return {
        type: 'mssql',
        ...commonOptions,
      };

    default:
      throw new Error(`Unsupported database type: ${dbType}`);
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
