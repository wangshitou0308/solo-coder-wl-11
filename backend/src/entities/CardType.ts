import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import { MembershipCard } from "./MembershipCard.js";

@Entity("card_types")
export class CardType {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 50 })
  name: string;

  @Column({ length: 20 })
  type: string;

  @Column({ type: "decimal", precision: 10, scale: 2 })
  price: number;

  @Column({ name: "duration_days" })
  durationDays: number;

  @Column({ name: "total_times", nullable: true })
  totalTimes: number;

  @Column({ type: "text", nullable: true })
  description: string;

  @Column({ default: true })
  active: boolean;

  @OneToMany(() => MembershipCard, (card) => card.cardType)
  membershipCards: MembershipCard[];
}
