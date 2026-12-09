export enum ConfigEnum {
  //这是配置文件的枚举
  //对应env文件的key，避免硬编码
  DB_HOST = 'DB_HOST',
  DB_DATABASE = 'DB_DATABASE',
  DB_USER = 'DB_USER',
  DB_PASSWORD = 'DB_PASSWORD',
  DB_ROOT_PASSWORD = 'DB_ROOT_PASSWORD',
  DB_PORT = 'DB_PORT',
  DB_TYPE = 'DB_TYPE',
  DB_SYNC = 'DB_SYNC',
}
export enum LogEnum {
  //这是日志文件的枚举
  //对应env文件的key，避免硬编码
  LOG_ON = 'LOG_ON',
}
