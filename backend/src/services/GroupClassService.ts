import { Repository } from "typeorm";
import { AppDataSource } from "../data-source.js";
import { GroupClass } from "../entities/GroupClass.js";
import { GroupBooking } from "../entities/GroupBooking.js";

export class GroupClassService {
  private classRepo: Repository<GroupClass>;
  private bookingRepo: Repository<GroupBooking>;

  constructor() {
    this.classRepo = AppDataSource.getRepository(GroupClass);
    this.bookingRepo = AppDataSource.getRepository(GroupBooking);
  }

  async create(data: Partial<GroupClass>) {
    const groupClass = this.classRepo.create(data);
    return await this.classRepo.save(groupClass);
  }

  async update(id: number, data: Partial<GroupClass>) {
    const groupClass = await this.classRepo.findOne({ where: { id } });
    if (!groupClass) throw new Error("课程不存在");
    Object.assign(groupClass, data);
    return await this.classRepo.save(groupClass);
  }

  async delete(id: number) {
    const groupClass = await this.classRepo.findOne({ where: { id } });
    if (!groupClass) throw new Error("课程不存在");
    await this.classRepo.remove(groupClass);
    return { message: "删除成功" };
  }

  async findAll(date?: string) {
    const qb = this.classRepo.createQueryBuilder("gc")
      .leftJoinAndSelect("gc.trainer", "trainer")
      .leftJoinAndSelect("trainer.user", "user")
      .leftJoinAndSelect("gc.room", "room");

    if (date) {
      const startOfDay = new Date(date + "T00:00:00");
      const endOfDay = new Date(date + "T23:59:59");
      qb.where("gc.startTime >= :start AND gc.startTime <= :end", { start: startOfDay, end: endOfDay });
    }

    qb.orderBy("gc.startTime", "ASC");
    return await qb.getMany();
  }

  async book(groupClassId: number, memberId: number) {
    const groupClass = await this.classRepo.findOne({ where: { id: groupClassId } });
    if (!groupClass) throw new Error("课程不存在");

    const existing = await this.bookingRepo.findOne({
      where: { groupClassId, memberId, status: "booked" },
    });
    if (existing) throw new Error("已预约该课程");

    if (groupClass.bookedCount < groupClass.capacity) {
      const booking = this.bookingRepo.create({
        groupClassId,
        memberId,
        status: "booked",
      });
      await this.bookingRepo.save(booking);
      groupClass.bookedCount += 1;
      await this.classRepo.save(groupClass);
      return { booking, status: "booked" };
    } else {
      const waitlistCount = await this.bookingRepo.count({
        where: { groupClassId, status: "waitlist" },
      });
      const booking = this.bookingRepo.create({
        groupClassId,
        memberId,
        status: "waitlist",
        waitlistOrder: waitlistCount + 1,
      });
      await this.bookingRepo.save(booking);
      return { booking, status: "waitlist" };
    }
  }

  async cancelBooking(groupClassId: number, memberId: number) {
    const booking = await this.bookingRepo.findOne({
      where: { groupClassId, memberId },
    });
    if (!booking) throw new Error("预约不存在");

    const wasBooked = booking.status === "booked";
    await this.bookingRepo.remove(booking);

    if (wasBooked) {
      const groupClass = await this.classRepo.findOne({ where: { id: groupClassId } });
      if (groupClass) {
        groupClass.bookedCount -= 1;
        await this.classRepo.save(groupClass);

        const firstWaitlist = await this.bookingRepo.findOne({
          where: { groupClassId, status: "waitlist" },
          order: { waitlistOrder: "ASC" },
        });
        if (firstWaitlist) {
          firstWaitlist.status = "booked";
          firstWaitlist.waitlistOrder = undefined;
          await this.bookingRepo.save(firstWaitlist);
          groupClass.bookedCount += 1;
          await this.classRepo.save(groupClass);
        }
      }
    }

    return { message: "取消成功" };
  }

  async getWaitlist(groupClassId: number) {
    return await this.bookingRepo.find({
      where: { groupClassId, status: "waitlist" },
      relations: ["member", "member.user"],
      order: { waitlistOrder: "ASC" },
    });
  }
}
