import {
  Column,
  Entity,
  JoinTable,
  ManyToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import type { Relation } from "typeorm";
import { User } from "./User.js";

@Entity("roles", { schema: "app_dev" })
export class Roles {
  @PrimaryGeneratedColumn({ type: "int", name: "id" })
  id: number;

  @Column("varchar", { name: "name", length: 255 })
  name: string;

  @ManyToMany(() => User, (user) => user.roles)
  @JoinTable({
    name: "user_roles",
    joinColumns: [{ name: "rolesId", referencedColumnName: "id" }],
    inverseJoinColumns: [{ name: "userId", referencedColumnName: "id" }],
    schema: "app_dev",
  })
  users: Relation<User[]>;
}
