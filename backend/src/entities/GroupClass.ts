import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from "typeorm";
import { Trainer } from "./Trainer.js";
import { Room } from "./Room.js";
import { GroupBooking } from "./GroupBooking.js";

@Entity("group_classes")
export class GroupClass {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: "trainer_id" })
  trainerId: number;

  @Column({ name: "room_id" })
  roomId: number;

  @Column({ length: 50 })
  name: string;

  @Column({ name: "start_time", type: "timestamp" })
  startTime: Date;

  @Column({ name: "end_time", type: "timestamp" })
  endTime: Date;

  @Column()
  capacity: number;

  @Column({ name: "booked_count", default: 0 })
  bookedCount: number;

  @Column({ length: 20, default: "scheduled" })
  status: string;

  @ManyToOne(() => Trainer, (trainer) => trainer.groupClasses)
  @JoinColumn({ name: "trainer_id" })
  trainer: Trainer;

  @ManyToOne(() => Room, (room) => room.groupClasses)
  @JoinColumn({ name: "room_id" })
  room: Room;

  @OneToMany(() => GroupBooking, (booking) => booking.groupClass)
  bookings: GroupBooking[];
}
