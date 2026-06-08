import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
  OneToMany,
} from "typeorm";
import { User } from "./User.js";
import { MembershipCard } from "./MembershipCard.js";
import { BodyTest } from "./BodyTest.js";
import { CheckIn } from "./CheckIn.js";
import { PTBooking } from "./PTBooking.js";
import { GroupBooking } from "./GroupBooking.js";

@Entity("members")
export class Member {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: "user_id", unique: true })
  userId: number;

  @Column({ length: 10, nullable: true })
  gender: string;

  @Column({ type: "date", nullable: true, name: "birthday" })
  birthday: string;

  @Column({ length: 50, nullable: true, name: "emergency_contact" })
  emergencyContact: string;

  @Column({ length: 20, nullable: true, name: "emergency_phone" })
  emergencyPhone: string;

  @Column({ type: "text", nullable: true })
  notes: string;

  @OneToOne(() => User, (user) => user.member)
  @JoinColumn({ name: "user_id" })
  user: User;

  @OneToMany(() => MembershipCard, (card) => card.member)
  membershipCards: MembershipCard[];

  @OneToMany(() => BodyTest, (bodyTest) => bodyTest.member)
  bodyTests: BodyTest[];

  @OneToMany(() => CheckIn, (checkIn) => checkIn.member)
  checkIns: CheckIn[];

  @OneToMany(() => PTBooking, (booking) => booking.member)
  ptBookings: PTBooking[];

  @OneToMany(() => GroupBooking, (booking) => booking.member)
  groupBookings: GroupBooking[];
}
