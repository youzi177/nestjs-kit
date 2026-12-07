import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { UsersService } from './users.service.js';
import { User } from './user.entity.js';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  getUsers() {
    return this.usersService.findAll();
  }
  // 添加用户
  @Post()
  addUser(@Body() body: { username: string; password: string }) {
    return this.usersService.create(body);
  }
  // 更新用户
  @Patch(':id')
  updateUser(
    @Param('id', ParseIntPipe) id: number,
    @Body() data: Partial<User>,
  ) {
    return this.usersService.update(id, data);
  }
  // 删除用户
  @Delete(':id')
  deleteUser(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.remove(id);
  }
  // 查询用户信息
  @Get(':id/profile')
  getUserProfile(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.findProfile(id);
  }
  @Get(':id/logs')
  getUserLogs(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.findUserLogs(id);
  }
  @Get(':id/logsbyGroup')
  async getLogsByGroup(@Param('id', ParseIntPipe) id: number) {
    // return this.userService.findLogsByGroup(2);
    const res = await this.usersService.findLogsByGroup(id);
    return res.map((o) => ({
      result: o.result,
      count: o.count,
    }));
    // return await this.usersService.findLogsByGroup(id);
  }
}
