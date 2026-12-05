import { Injectable } from '@nestjs/common';

@Injectable()
export class UsersService {
  findAll() {
    return {
      code: 0,
      data: [
        {
          id: 1,
          username: 'admin',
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
