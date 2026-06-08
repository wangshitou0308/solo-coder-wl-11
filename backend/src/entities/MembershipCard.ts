import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { Member } from "./Member.js";
import { CardType } from "./CardType.js";

@Entity("membership_cards")
export class MembershipCard {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: "member_id" })
  memberId: number;

  @Column({ name: "card_type_id" })
  cardTypeId: number;

  @Column({ name: "start_date", type: "date" })
  startDate: string;

  @Column({ name: "end_date", type: "date" })
  endDate: string;

  @Column({ name: "remaining_times", nullable: true })
  remainingTimes: number;

  @Column({ type: "decimal", precision: 10, scale: 2, default: 0 })
  balance: number;

  @Column({ length: 20, default: "active" })
  status: string;

  @CreateDateColumn({ name: "created_at" })
  createdAt: Date;

  @ManyToOne(() => Member, (member) => member.membershipCards)
  @JoinColumn({ name: "member_id" })
  member: Member;

  @ManyToOne(() => CardType, (cardType) => cardType.membershipCards)
  @JoinColumn({ name: "card_type_id" })
  cardType: CardType;
}
