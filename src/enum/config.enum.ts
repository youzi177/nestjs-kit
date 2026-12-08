export enum ConfigEnum {
  //这是配置文件的枚举
  //对应env文件的key，避免硬编码
  MYSQL_HOST = 'MYSQL_HOST',
  MYSQL_DATABASE = 'MYSQL_DATABASE',
  MYSQL_USER = 'MYSQL_USER',
  MYSQL_PASSWORD = 'MYSQL_PASSWORD',
  MYSQL_ROOT_PASSWORD = 'MYSQL_ROOT_PASSWORD',
  MYSQL_PORT = 'MYSQL_PORT',
  DB_TYPE = 'DB_TYPE',
  DB_SYNC = 'DB_SYNC',
}
export enum LogEnum {
  //这是日志文件的枚举
  //对应env文件的key，避免硬编码
  LOG_ON = 'LOG_ON',
}
