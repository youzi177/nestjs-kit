import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './user.entity.js';
import { Repository } from 'typeorm';
import { Logs } from '../logger/logs.entity.js';
import { getUserDto } from './dto/getUser.dto.js';
import { conditonUtils } from '../utils/db.helper.js';
import { Roles } from '../roles/roles.entity.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Logs)
    private readonly logs: Repository<Logs>,
    @InjectRepository(Roles)
    private readonly rolesRepository: Repository<Roles>,
  ) {}
  // 按照条件查询范围用户
  async findAll(query: getUserDto): Promise<User[]> {
    const { limit, page, username, gender, role } = query;
    const take = limit || 10;
    const skip = ((page || 1) - 1) * take;
    // 进阶查询封装
    // obj是可选的参数，如果传了就使用，没有传就使用默认值
    const obj = {
      'user.username': username,
      'profile.gender': gender,
      'roles.name': role,
    };
    const builder = this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.profile', 'profile')
      .leftJoinAndSelect('user.roles', 'roles')
      .take(take)
      .skip(skip);
    return conditonUtils<User>(builder, obj).getMany();
  }
  // 查询一个用户
  async find(id: number) {
    return this.userRepository.findOne({ where: { id }, relations: { profile: true, logs: true, roles: true } });
  }
  // 创建一个用户
  async create(user: { username: string; password: string }) {
    // 查询默认用户角色
    const role = await this.rolesRepository.findOneBy({ name: '普通用户' });
    if (!role) {
      throw new InternalServerErrorException('默认用户角色未配置');
    }
    const userTmp = this.userRepository.create({
      ...user,
      profile: {},
      roles: [role],
    });
    return this.userRepository.save(userTmp);
  }
  // 更新一个用户,Partial表示部分更新
 async update(id: number, user: Partial<User>) {
    const userTemp = await this.findProfile(id);
    if (!userTemp) {
      throw new NotFoundException('用户不存在');
    }
    const newUser = this.userRepository.merge(userTemp, user);
    return this.userRepository.save(newUser);
  }
  // 删除一个用户
  async removeUser(id: number) {
    // 删除关联的用户信息和日志信息
    const user = await this.userRepository.findOne({
      where: { id },
      relations: { profile: true, logs: true },
    });
    if (!user) {
      throw new NotFoundException('用户不存在');
    }
    return this.userRepository.remove(user);
  }
  // 查询用户详情
  findProfile(id: number) {
    return this.userRepository.findOne({
      where: { id },
      // 关联查询，查询user表中关联的profile数据
      relations: { profile: true },
      // 只查询profile表中的gender和photo字段，剔除其他字段
      // select: {
      //   id: true,
      //   username: true,
      //   profile: {
      //     gender: true,
      //     photo: true,
      //   },
      // },
    });
  }
  // 查询日志
  async findUserLogs(id: number) {
    // const user = await this.find(id)
    return this.logs.find({
      where: { id },
      // 关联查询
      relations: { user: true },
    });
  }
  findLogsByGroup(id: number) {
    return (
      this.logs
        .createQueryBuilder('logs')
        .select('logs.result', 'result')
        .addSelect('COUNT(logs.result)', 'count')
        .leftJoinAndSelect('logs.user', 'user')
        .where('user.id = :id', { id })
        .groupBy('logs.result')
        // .orderBy('result', 'DESC')//根据result降序排列
        .orderBy('count', 'DESC') //根据count降序排列
        .addOrderBy('result', 'DESC') //根据result降序排列
        .limit(1)
        .getRawMany()
    );
  }
}
