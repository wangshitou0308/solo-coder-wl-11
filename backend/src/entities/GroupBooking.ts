import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { GroupClass } from "./GroupClass.js";
import { Member } from "./Member.js";

@Entity("group_bookings")
export class GroupBooking {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: "group_class_id" })
  groupClassId: number;

  @Column({ name: "member_id" })
  memberId: number;

  @Column({ length: 20, default: "booked" })
  status: string;

  @Column({ name: "waitlist_order", nullable: true })
  waitlistOrder: number;

  @CreateDateColumn({ name: "created_at" })
  createdAt: Date;

  @ManyToOne(() => GroupClass, (groupClass) => groupClass.bookings)
  @JoinColumn({ name: "group_class_id" })
  groupClass: GroupClass;

  @ManyToOne(() => Member, (member) => member.groupBookings)
  @JoinColumn({ name: "member_id" })
  member: Member;
}
