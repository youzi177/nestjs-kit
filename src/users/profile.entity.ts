import { AfterRemove, BeforeRemove, Column, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import type { Relation } from 'typeorm';
import { User } from './user.entity.js';
@Entity()
export class Profile {
  @PrimaryGeneratedColumn()
  id: number;
  @Column({ default: 1 })
  gender: number;
  @Column({ default: 'https://i.pravatar.cc/300' })
  photo: string;
  @Column({ default: '' })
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
