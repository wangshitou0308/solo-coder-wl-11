import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { Member } from "./Member.js";
import { Trainer } from "./Trainer.js";

@Entity("body_tests")
export class BodyTest {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: "member_id" })
  memberId: number;

  @Column({ name: "trainer_id", nullable: true })
  trainerId: number;

  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  height: number;

  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  weight: number;

  @Column({ name: "body_fat", type: "decimal", precision: 5, scale: 2, nullable: true })
  bodyFat: number;

  @Column({ name: "muscle_mass", type: "decimal", precision: 5, scale: 2, nullable: true })
  muscleMass: number;

  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  chest: number;

  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  waist: number;

  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  hip: number;

  @Column({ type: "decimal", precision: 5, scale: 2, nullable: true })
  arm: number;

  @Column({ name: "photo_url", nullable: true, length: 500 })
  photoUrl: string;

  @Column({ type: "text", nullable: true })
  notes: string;

  @Column({ name: "test_date", type: "date" })
  testDate: string;

  @ManyToOne(() => Member, (member) => member.bodyTests)
  @JoinColumn({ name: "member_id" })
  member: Member;

  @ManyToOne(() => Trainer, (trainer) => trainer.bodyTests)
  @JoinColumn({ name: "trainer_id" })
  trainer: Trainer;
}
