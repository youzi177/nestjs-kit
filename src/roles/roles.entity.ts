import { Column, Entity, ManyToMany, PrimaryGeneratedColumn } from 'typeorm';
import { User } from '../users/user.entity.js';
import type { Relation } from 'typeorm';

@Entity()
export class Roles {
  @PrimaryGeneratedColumn()
  id: number;
  @Column()
  name: string;
  // 多对多关系
  @ManyToMany(() => User, (user) => user.roles)
  users: Relation<User[]>;
}
