import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { Trainer } from "./Trainer.js";

@Entity("trainer_schedules")
export class TrainerSchedule {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: "trainer_id" })
  trainerId: number;

  @Column({ type: "date" })
  date: string;

  @Column({ name: "start_time", length: 10 })
  startTime: string;

  @Column({ name: "end_time", length: 10 })
  endTime: string;

  @Column({ name: "is_available", default: true })
  isAvailable: boolean;

  @ManyToOne(() => Trainer, (trainer) => trainer.schedules)
  @JoinColumn({ name: "trainer_id" })
  trainer: Trainer;
}
