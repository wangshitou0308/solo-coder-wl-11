import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { Member } from "./Member.js";
import { Trainer } from "./Trainer.js";
import { TrainerSchedule } from "./TrainerSchedule.js";

@Entity("pt_bookings")
export class PTBooking {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: "member_id" })
  memberId: number;

  @Column({ name: "trainer_id" })
  trainerId: number;

  @Column({ name: "schedule_id", nullable: true })
  scheduleId: number;

  @Column({ name: "start_time", type: "timestamp" })
  startTime: Date;

  @Column({ name: "end_time", type: "timestamp" })
  endTime: Date;

  @Column({ length: 20, default: "booked" })
  status: string;

  @Column({ name: "training_content", type: "text", nullable: true })
  trainingContent: string;

  @Column({ type: "int", nullable: true })
  calories: number;

  @Column({ type: "int", nullable: true })
  evaluation: number;

  @Column({ name: "completed_at", type: "timestamp", nullable: true })
  completedAt: Date;

  @CreateDateColumn({ name: "created_at" })
  createdAt: Date;

  @ManyToOne(() => Member, (member) => member.ptBookings)
  @JoinColumn({ name: "member_id" })
  member: Member;

  @ManyToOne(() => Trainer, (trainer) => trainer.ptBookings)
  @JoinColumn({ name: "trainer_id" })
  trainer: Trainer;

  @ManyToOne(() => TrainerSchedule)
  @JoinColumn({ name: "schedule_id" })
  schedule: TrainerSchedule;
}
