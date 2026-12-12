import { ObjectLiteral, SelectQueryBuilder } from 'typeorm';

export const conditonUtils = <T extends ObjectLiteral>(
  builder: SelectQueryBuilder<T>,
  obj: Record<string, unknown>,
) => {
  Object.entries(obj).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      // builder.andWhere('profile.gender = :gender', { gender:gender });
      builder.andWhere(`${key} = :${key}`, { [key]: value });
    }
  });
  return builder;
};
// 备份，查询演进过程
   // 进阶查询
    // const builder = this.userRepository
    //   .createQueryBuilder('user')
    //   .leftJoinAndSelect('user.profile', 'profile')
    //   .leftJoinAndSelect('user.roles', 'roles')
    //   .take(take)
    //   .skip(skip);

    // const filters = [
    //   { column: 'user.username', parameter: 'username', value: username },
    //   { column: 'profile.gender', parameter: 'gender', value: gender },
    //   { column: 'roles.name', parameter: 'role', value: role },
    // ];

    // for (const { column, parameter, value } of filters.filter(
    //   ({ value }) => value !== undefined,
    // )) {
    //   builder.andWhere(`${column} = :${parameter}`, { [parameter]: value });
    // }

    // return builder.getMany();
    // 基础查询，有错误，需要判断undefine的情况
    // return this.userRepository.find({
    //   select:{
    //     id:true,
    //     username:true,
    //     profile:{
    //       gender:true
    //     }
    //   },
    //   relations:{
    //     profile:true,
    //     roles:true
    //   },
    //   where:{
    //     username,
    //     profile:{
    //       gender,
    //     },
    //     roles:{
    //       name:role
    //     }
    //   },
    //   take,
    //   skip
    // })
    // 进阶查询，但是可选参数为undefine的时候，查询的数据为空
    // return this.userRepository
    //   .createQueryBuilder('user')
    //   .leftJoinAndSelect('user.profile', 'profile')
    //   .leftJoinAndSelect('user.roles', 'roles')
    //   .where('user.username = :username', { username })
    //   .andWhere('profile.gender = :gender', { gender })
    //   .andWhere('roles.name = :role', { role })
    //   .take(take)
    //   .skip(skip)
    //   .getMany();
    // 进阶查询，修复可选参数不传，查询出来的数据为空的问题
    // const builder = this.userRepository
    //   .createQueryBuilder('user')
    //   .leftJoinAndSelect('user.profile', 'profile')
    //   .leftJoinAndSelect('user.roles', 'roles')
    //   .take(take)
    //   .skip(skip);
    // if (username !== undefined) {
    //   builder.where('user.username = :username', { username });
    // }
    // if (gender !== undefined) {
    //   builder.andWhere('profile.gender = :gender', { gender });
    // }
    // if (role !== undefined) {
    //   builder.andWhere('roles.name = :role', { role });
    // }
    // return builder.getMany();
    // 进阶查询优化版
    // const builder = this.userRepository
    //   .createQueryBuilder('user')
    //   .leftJoinAndSelect('user.profile', 'profile')
    //   .leftJoinAndSelect('user.roles', 'roles')
    //   .take(take)
    //   .skip(skip);
    // builder.andWhere(username ? 'user.username = :username' : '1=1', { username });
    // const obj = {
    //   'profile.gender': gender,
    //   'roles.name': role,
    // };
    // Object.entries(obj).forEach(([key, value]) => {
    //   if (value !== undefined && value !== null && value !== '') {
    //     // builder.andWhere('profile.gender = :gender', { gender:gender });
    //     builder.andWhere(`${key} = :${key}`, { [key]: value });
    //   }
    // });
    // return builder.getMany();