import { AfterRemove, BeforeRemove, Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import { User } from '../users/user.entity.js';

@Entity()
export class Logs {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  path: string;

  @Column()
  method: string;

  @Column()
  data: string;

  @Column()
  result: number;
  // 多对一关系：多个日志一个用户
  // Relation解决ESM依赖循环问题，否则会报错
  @ManyToOne(() => User, (user) => user.logs)
  // @JoinColumn({}) //可写可不写，默认外键都是放在多的一方
  user: Relation<User>;

  @BeforeRemove()
  beforeRemove() {
    console.log(`[Logs] BeforeRemove: id=${this.id}`);
  }

  @AfterRemove()
  afterRemove() {
    console.log('[Logs] AfterRemove: log removed');
  }
}
