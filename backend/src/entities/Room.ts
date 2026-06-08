import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import { GroupClass } from "./GroupClass.js";

@Entity("rooms")
export class Room {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 50 })
  name: string;

  @Column()
  capacity: number;

  @Column({ length: 20 })
  type: string;

  @OneToMany(() => GroupClass, (groupClass) => groupClass.room)
  groupClasses: GroupClass[];
}
