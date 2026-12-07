import {
  Column,
  Entity,
  ManyToMany,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import type { Relation } from "typeorm";
import { Logs } from "./Logs.js";
import { Profile } from "./Profile.js";
import { Roles } from "./Roles.js";

@Entity("user", { schema: "app_dev" })
export class User {
  @PrimaryGeneratedColumn({ type: "int", name: "id" })
  id: number;

  @Column("varchar", { name: "username", length: 255 })
  username: string;

  @Column("varchar", { name: "password", length: 255 })
  password: string;

  @OneToMany(() => Logs, (logs) => logs.user)
  logs: Relation<Logs[]>;

  @OneToOne(() => Profile, (profile) => profile.user)
  profile: Relation<Profile>;

  @ManyToMany(() => Roles, (roles) => roles.users)
  roles: Relation<Roles[]>;
}
