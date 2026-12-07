# NestKit

**A practical and extensible NestJS starter kit for building backend applications.**

NestKit 是一个面向实际业务开发的 NestJS 通用工程模板，旨在提供规范、实用、易于扩展的后端项目基础设施，帮助开发者快速搭建高质量的 NestJS 应用。

项目以单体应用为基础，围绕常见的后端开发需求，逐步完善工程配置、基础模块和开发规范，减少重复的初始化工作，让开发者更加专注于业务本身。

# 使用方式

下载依赖：

```
pnpm install
```

配置env：（复制示例的配置文件重命名为env，env作为生产环境，.env.development作为开发环境，.env.development优先，覆盖env文件）

```shell
cp .env.example .env
```

安装mysql

```shell
# 开发环境
docker compose \
  -f docker-compose-mysql.yml \
  --env-file .env \
  --env-file .env.development \
  up -d

# 生产环境
docker compose \
  -f docker-compose-mysql.yml \
  --env-file .env \
  --env-file .env.production \
  up -d

# 查看容器
docker compose -f docker-compose-mysql.yml ps

# 停止容器
docker compose -f docker-compose-mysql.yml down
```

运行项目：（项目配置了cross-env，可以根据环境选择不同的配置文件）

```shell
# 开发环境运行
pnpm start:dev

# 生产环境运行
pnpm start:prod
```

数据库迁移（原有数据库，需要生成实体类）

```shell
pnpm exec typeorm-model-generator `
  -h 192.168.2.138 `
  -p 3306 `
  -d app_dev `
  -u youzi177 `
  -x dev_password `
  -e mysql `
  -o ./src/entities `
  --useRelation
```

生成之后只保留实体类文件，其他配置文件删除，然后在TypeOrmModule导入实体类即可

```ts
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
          logging: ['error'], // 日志级别
          // mysql2 驱动额外配置
          extra: {
            allowPublicKeyRetrieval: isDev,
          },
        }) as TypeOrmModuleOptions,
    }),
```

