import {
  AfterRemove,
  BeforeRemove,
  Column,
  Entity,
  JoinTable,
  ManyToMany,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Logs } from '../logger/logs.entity.js';
import type { Relation } from 'typeorm';
import { Roles } from '../roles/roles.entity.js';
import { Profile } from './profile.entity.js';
@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number;
  @Column({ unique: true })
  username: string;
  @Column()
  password: string;

  @OneToOne(() => Profile, (profile) => profile.user, { cascade: ['remove'] })
  profile: Relation<Profile>;

  // 一对多关系：一个用户多个日志
  // Relation解决ESM依赖循环问题，否则会报错
  @OneToMany(() => Logs, (logs) => logs.user, { cascade: ['remove'] })
  logs: Relation<Logs[]>;

  // 多对多关系
  @ManyToMany(() => Roles, (roles) => roles.users)
  @JoinTable({ name: 'user_roles' })
  roles: Relation<Roles[]>;

  @BeforeRemove()
  beforeRemove() {
    console.log(`[User] BeforeRemove: id=${this.id}`);
  }

  @AfterRemove()
  afterRemove() {
    console.log('[User] AfterRemove: user removed');
  }
}
