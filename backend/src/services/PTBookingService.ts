import { Repository } from "typeorm";
import { AppDataSource } from "../data-source.js";
import { PTBooking } from "../entities/PTBooking.js";
import { TrainerSchedule } from "../entities/TrainerSchedule.js";
import { MembershipCard } from "../entities/MembershipCard.js";
import { Member } from "../entities/Member.js";
import { NotificationService } from "./NotificationService.js";
import { MembershipCardService } from "./MembershipCardService.js";

export class PTBookingService {
  private bookingRepo: Repository<PTBooking>;
  private scheduleRepo: Repository<TrainerSchedule>;
  private cardRepo: Repository<MembershipCard>;
  private memberRepo: Repository<Member>;
  private notificationService: NotificationService;
  private cardService: MembershipCardService;

  constructor() {
    this.bookingRepo = AppDataSource.getRepository(PTBooking);
    this.scheduleRepo = AppDataSource.getRepository(TrainerSchedule);
    this.cardRepo = AppDataSource.getRepository(MembershipCard);
    this.memberRepo = AppDataSource.getRepository(Member);
    this.notificationService = new NotificationService();
    this.cardService = new MembershipCardService();
  }

  async book(data: { memberId: number; trainerId: number; scheduleId?: number; startTime: Date; endTime: Date; membershipCardId?: number }) {
    const memberCards = await this.cardRepo.find({
      where: { memberId: data.memberId },
      relations: ["cardType"],
    });

    const today = new Date().toISOString().split("T")[0];
    const hasValidCard = memberCards.some(c => c.status === "active" && c.endDate >= today);
    if (!hasValidCard) {
      throw new Error("无有效会员卡，无法预约私教课");
    }

    const ptCard = memberCards.find(c =>
      c.status === "active" &&
      c.endDate >= today &&
      c.cardType.type === "count" &&
      c.remainingTimes !== null &&
      c.remainingTimes !== undefined &&
      c.remainingTimes > 0
    );
    if (!ptCard) {
      throw new Error("无有效的私教次卡或剩余课时不足，无法预约私教课");
    }

    if (data.scheduleId) {
      const schedule = await this.scheduleRepo.findOne({ where: { id: data.scheduleId } });
      if (!schedule || !schedule.isAvailable) {
        throw new Error("该时段不可预约");
      }
    }

    const existingBooking = await this.bookingRepo
      .createQueryBuilder("b")
      .where("b.trainerId = :trainerId", { trainerId: data.trainerId })
      .andWhere("b.status = :status", { status: "booked" })
      .andWhere("b.startTime < :endTime AND b.endTime > :startTime", {
        endTime: data.endTime,
        startTime: data.startTime,
      })
      .getOne();
    if (existingBooking) {
      throw new Error("该时段已有预约，不可重复预约");
    }

    if (data.scheduleId) {
      await this.scheduleRepo.update(data.scheduleId, { isAvailable: false });
    }

    const booking = this.bookingRepo.create({
      memberId: data.memberId,
      trainerId: data.trainerId,
      scheduleId: data.scheduleId ?? null,
      startTime: data.startTime,
      endTime: data.endTime,
      status: "booked",
    });
    const saved = await this.bookingRepo.save(booking);

    const member = await this.memberRepo.findOne({ where: { id: data.memberId }, relations: ["user"] });
    const trainer = await AppDataSource.getRepository("trainers" as never).findOne({
      where: { id: data.trainerId },
      relations: ["user"],
    });

    if (member?.user) {
      await this.notificationService.send({
        userId: member.user.id,
        title: "私教课预约成功",
        content: `您已成功预约${new Date(data.startTime).toLocaleString("zh-CN")}的私教课，剩余${(ptCard.remainingTimes ?? 0) - 0}课时`,
        type: "booking",
      });
    }

    if (trainer && (trainer as any).user) {
      await this.notificationService.send({
        userId: (trainer as any).user.id,
        title: "新的私教课预约",
        content: `${member?.user?.name || "会员"}预约了${new Date(data.startTime).toLocaleString("zh-CN")}的私教课`,
        type: "booking",
      });
    }

    return saved;
  }

  async findByMember(memberId: number) {
    return await this.bookingRepo.find({
      where: { memberId },
      relations: ["trainer", "trainer.user"],
      order: { startTime: "DESC" },
    });
  }

  async findByTrainer(trainerId: number) {
    return await this.bookingRepo.find({
      where: { trainerId },
      relations: ["member", "member.user"],
      order: { startTime: "DESC" },
    });
  }

  async complete(id: number, data: { trainingContent?: string; calories?: number; evaluation?: number; membershipCardId?: number }) {
    const booking = await this.bookingRepo.findOne({ where: { id }, relations: ["member", "member.user"] });
    if (!booking) throw new Error("预约不存在");
    if (booking.status !== "booked") throw new Error("该预约状态不可完成");

    const memberCards = await this.cardRepo.find({
      where: { memberId: booking.memberId, status: "active" },
      relations: ["cardType"],
    });

    const today = new Date().toISOString().split("T")[0];
    const ptCard = memberCards.find(c =>
      c.status === "active" &&
      c.endDate >= today &&
      c.cardType.type === "count" &&
      c.remainingTimes !== null &&
      c.remainingTimes !== undefined &&
      c.remainingTimes > 0
    );

    if (ptCard) {
      await this.cardService.deductTimes(ptCard.id, 1);
    } else {
      throw new Error("无有效的私教次卡或剩余课时不足，无法完成课程");
    }

    booking.status = "completed";
    booking.trainingContent = data.trainingContent ?? booking.trainingContent;
    booking.calories = data.calories ?? booking.calories;
    booking.evaluation = data.evaluation ?? booking.evaluation;
    booking.completedAt = new Date();
    const saved = await this.bookingRepo.save(booking);

    if (booking.member?.user) {
      await this.notificationService.send({
        userId: booking.member.user.id,
        title: "私教课已完成",
        content: `您${new Date(booking.startTime).toLocaleString("zh-CN")}的私教课已完成，剩余${(ptCard.remainingTimes ?? 1) - 1}课时`,
        type: "booking",
      });
    }

    return saved;
  }

  async cancel(id: number) {
    const booking = await this.bookingRepo.findOne({
      where: { id },
      relations: ["member", "member.user"],
    });
    if (!booking) throw new Error("预约不存在");
    if (booking.status !== "booked") throw new Error("该预约状态不可取消");

    if (booking.scheduleId) {
      await this.scheduleRepo.update(booking.scheduleId, { isAvailable: true });
    }

    booking.status = "cancelled";
    const saved = await this.bookingRepo.save(booking);

    if (booking.member?.user) {
      await this.notificationService.send({
        userId: booking.member.user.id,
        title: "私教课已取消",
        content: `您${new Date(booking.startTime).toLocaleString("zh-CN")}的私教课已取消`,
        type: "booking",
      });
    }

    const trainer = await AppDataSource.getRepository("trainers" as never).findOne({
      where: { id: booking.trainerId },
      relations: ["user"],
    });
    if (trainer && (trainer as any).user) {
      await this.notificationService.send({
        userId: (trainer as any).user.id,
        title: "私教课预约已取消",
        content: `${booking.member?.user?.name || "会员"}取消了${new Date(booking.startTime).toLocaleString("zh-CN")}的私教课`,
        type: "booking",
      });
    }

    return saved;
  }
}
