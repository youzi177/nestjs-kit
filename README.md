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
docker compose -f docker-compose-mysql.yml --env-file .env.development up -d

# 生产环境
docker compose -f docker-compose-mysql.yml --env-file .env.production up -d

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

