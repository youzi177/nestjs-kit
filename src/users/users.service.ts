import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ConfigEnum } from '../enum/config.enum.js';

@Injectable()
export class UsersService {
  constructor(private readonly configService: ConfigService) {}
  findAll() {
    return {
      code: 0,
      data: [
        {
          id: 1,
          username: 'admin',
          env: this.configService.get(ConfigEnum.MYSQL_DATABASE),
        },
      ],
      message: '获取用户列表成功',
    };
  }

  createUser(username: string) {
    return {
      code: 0,
      data: {
        id: 2,
        username,
      },
      message: '添加用户成功',
    };
  }
}
