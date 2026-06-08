import { Repository } from "typeorm";
import { AppDataSource } from "../data-source.js";
import { PTBooking } from "../entities/PTBooking.js";
import { TrainerSchedule } from "../entities/TrainerSchedule.js";
import { MembershipCard } from "../entities/MembershipCard.js";

export class PTBookingService {
  private bookingRepo: Repository<PTBooking>;
  private scheduleRepo: Repository<TrainerSchedule>;
  private cardRepo: Repository<MembershipCard>;

  constructor() {
    this.bookingRepo = AppDataSource.getRepository(PTBooking);
    this.scheduleRepo = AppDataSource.getRepository(TrainerSchedule);
    this.cardRepo = AppDataSource.getRepository(MembershipCard);
  }

  async book(data: { memberId: number; trainerId: number; scheduleId?: number; startTime: Date; endTime: Date }) {
    if (data.scheduleId) {
      const schedule = await this.scheduleRepo.findOne({ where: { id: data.scheduleId } });
      if (!schedule || !schedule.isAvailable) {
        throw new Error("该时段不可预约");
      }
      await this.scheduleRepo.update(data.scheduleId, { isAvailable: false });
    }

    const memberCards = await this.cardRepo.find({
      where: { memberId: data.memberId, status: "active" },
    });
    const ptCard = memberCards.find(c => c.remainingTimes !== null && c.remainingTimes !== undefined && c.remainingTimes > 0);
    if (ptCard) {
      ptCard.remainingTimes -= 1;
      if (ptCard.remainingTimes <= 0) {
        ptCard.status = "used_up";
      }
      await this.cardRepo.save(ptCard);
    }

    const booking = this.bookingRepo.create({
      ...data,
      status: "booked",
    });
    return await this.bookingRepo.save(booking);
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

  async complete(id: number, data: { trainingContent?: string; calories?: number; evaluation?: number }) {
    const booking = await this.bookingRepo.findOne({ where: { id } });
    if (!booking) throw new Error("预约不存在");
    if (booking.status !== "booked") throw new Error("该预约状态不可完成");

    booking.status = "completed";
    booking.trainingContent = data.trainingContent ?? booking.trainingContent;
    booking.calories = data.calories ?? booking.calories;
    booking.evaluation = data.evaluation ?? booking.evaluation;
    booking.completedAt = new Date();
    return await this.bookingRepo.save(booking);
  }

  async cancel(id: number) {
    const booking = await this.bookingRepo.findOne({ where: { id } });
    if (!booking) throw new Error("预约不存在");
    if (booking.status !== "booked") throw new Error("该预约状态不可取消");

    if (booking.scheduleId) {
      await this.scheduleRepo.update(booking.scheduleId, { isAvailable: true });
    }

    booking.status = "cancelled";
    return await this.bookingRepo.save(booking);
  }
}
