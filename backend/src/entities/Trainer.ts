import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
  OneToMany,
} from "typeorm";
import { User } from "./User.js";
import { TrainerSchedule } from "./TrainerSchedule.js";
import { PTBooking } from "./PTBooking.js";
import { GroupClass } from "./GroupClass.js";
import { BodyTest } from "./BodyTest.js";

@Entity("trainers")
export class Trainer {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: "user_id", unique: true })
  userId: number;

  @Column({ type: "simple-array", nullable: true })
  specialties: string[];

  @Column({ type: "simple-array", nullable: true })
  certifications: string[];

  @Column({ type: "text", nullable: true })
  bio: string;

  @Column({ type: "decimal", precision: 3, scale: 2, default: 0 })
  rating: number;

  @OneToOne(() => User, (user) => user.trainer)
  @JoinColumn({ name: "user_id" })
  user: User;

  @OneToMany(() => TrainerSchedule, (schedule) => schedule.trainer)
  schedules: TrainerSchedule[];

  @OneToMany(() => PTBooking, (booking) => booking.trainer)
  ptBookings: PTBooking[];

  @OneToMany(() => GroupClass, (groupClass) => groupClass.trainer)
  groupClasses: GroupClass[];

  @OneToMany(() => BodyTest, (bodyTest) => bodyTest.trainer)
  bodyTests: BodyTest[];
}
