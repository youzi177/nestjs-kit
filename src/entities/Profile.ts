import {
  Column,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import type { Relation } from "typeorm";
import { User } from "./User.js";

@Entity("profile", { schema: "app_dev" })
export class Profile {
  @PrimaryGeneratedColumn({ type: "int", name: "id" })
  id: number;

  @Column("int", { name: "gender" })
  gender: number;

  @Column("varchar", { name: "photo", length: 255 })
  photo: string;

  @Column("varchar", { name: "address", length: 255 })
  address: string;

  @OneToOne(() => User, (user) => user.profile, {
    onDelete: "NO ACTION",
    onUpdate: "NO ACTION",
  })
  @JoinColumn([{ name: "userId", referencedColumnName: "id" }])
  user: Relation<User>;
}
