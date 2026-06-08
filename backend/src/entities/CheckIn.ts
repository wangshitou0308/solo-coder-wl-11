import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { Member } from "./Member.js";
import { MembershipCard } from "./MembershipCard.js";

@Entity("check_ins")
export class CheckIn {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: "member_id" })
  memberId: number;

  @Column({ name: "membership_card_id", nullable: true })
  membershipCardId: number;

  @Column({ name: "check_in_type", length: 20, default: "normal" })
  checkInType: string;

  @Column({ name: "training_type", length: 20, nullable: true })
  trainingType: string;

  @Column({ type: "text", nullable: true })
  notes: string;

  @Column({ name: "check_in_time", type: "timestamp" })
  checkInTime: Date;

  @ManyToOne(() => Member, (member) => member.checkIns)
  @JoinColumn({ name: "member_id" })
  member: Member;

  @ManyToOne(() => MembershipCard)
  @JoinColumn({ name: "membership_card_id" })
  membershipCard: MembershipCard;
}
