import {
  AfterRemove,
  BeforeRemove,
  Column,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { User } from './user.entity.js';
@Entity()
export class Profile {
  @PrimaryGeneratedColumn()
  id: number;
  @Column()
  gender: number;
  @Column()
  photo: string;
  @Column()
  address: string;

  @OneToOne(() => User, (user) => user.profile)
  @JoinColumn()
  user: Relation<User>;

  @BeforeRemove()
  beforeRemove() {
    console.log(`[Profile] BeforeRemove: id=${this.id}`);
  }

  @AfterRemove()
  afterRemove() {
    console.log('[Profile] AfterRemove: profile removed');
  }
}
