import { Repository } from "typeorm";
import { AppDataSource } from "../data-source.js";
import { GroupClass } from "../entities/GroupClass.js";
import { GroupBooking } from "../entities/GroupBooking.js";
import { MembershipCard } from "../entities/MembershipCard.js";
import { NotificationService } from "./NotificationService.js";

export class GroupClassService {
  private classRepo: Repository<GroupClass>;
  private bookingRepo: Repository<GroupBooking>;
  private cardRepo: Repository<MembershipCard>;
  private notificationService: NotificationService;

  constructor() {
    this.classRepo = AppDataSource.getRepository(GroupClass);
    this.bookingRepo = AppDataSource.getRepository(GroupBooking);
    this.cardRepo = AppDataSource.getRepository(MembershipCard);
    this.notificationService = new NotificationService();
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
    if (groupClass.status !== "scheduled") throw new Error("该课程当前不可预约");

    const memberCards = await this.cardRepo.find({
      where: { memberId },
      relations: ["cardType"],
    });

    const today = new Date().toISOString().split("T")[0];
    const hasValidCard = memberCards.some(c => c.status === "active" && c.endDate >= today);
    if (!hasValidCard) {
      throw new Error("无有效会员卡，无法预约团课");
    }

    const existing = await this.bookingRepo.findOne({
      where: { groupClassId, memberId, status: "booked" },
    });
    if (existing) throw new Error("已预约该课程，不可重复预约");

    const existingWaitlist = await this.bookingRepo.findOne({
      where: { groupClassId, memberId, status: "waitlist" },
    });
    if (existingWaitlist) throw new Error("已在候补队列中");

    if (groupClass.bookedCount < groupClass.capacity) {
      const booking = this.bookingRepo.create({
        groupClassId,
        memberId,
        status: "booked",
      });
      await this.bookingRepo.save(booking);
      groupClass.bookedCount += 1;
      await this.classRepo.save(groupClass);

      await this.sendBookingNotification(memberId, groupClass, "booked");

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

      await this.sendBookingNotification(memberId, groupClass, "waitlist");

      return { booking, status: "waitlist" };
    }
  }

  private async sendBookingNotification(memberId: number, groupClass: GroupClass, status: string) {
    const member = await AppDataSource.getRepository("members" as never).findOne({
      where: { id: memberId },
      relations: ["user"],
    });

    if (member && (member as any).user) {
      const className = groupClass.name;
      const timeStr = new Date(groupClass.startTime).toLocaleString("zh-CN");

      if (status === "booked") {
        await this.notificationService.send({
          userId: (member as any).user.id,
          title: "团课预约成功",
          content: `您已成功预约${className}（${timeStr}）`,
          type: "booking",
        });
      } else {
        await this.notificationService.send({
          userId: (member as any).user.id,
          title: "进入候补队列",
          content: `${className}（${timeStr}）已满员，您已进入候补队列`,
          type: "booking",
        });
      }
    }
  }

  async cancelBooking(groupClassId: number, memberId: number) {
    const booking = await this.bookingRepo.findOne({
      where: { groupClassId, memberId },
      relations: ["member", "member.user", "groupClass"],
    });
    if (!booking) throw new Error("预约不存在");

    const wasBooked = booking.status === "booked";
    const wasWaitlist = booking.status === "waitlist";
    await this.bookingRepo.remove(booking);

    if (wasBooked) {
      const groupClass = await this.classRepo.findOne({ where: { id: groupClassId } });
      if (groupClass) {
        groupClass.bookedCount -= 1;
        await this.classRepo.save(groupClass);

        const firstWaitlist = await this.bookingRepo.findOne({
          where: { groupClassId, status: "waitlist" },
          relations: ["member", "member.user"],
          order: { waitlistOrder: "ASC" },
        });
        if (firstWaitlist) {
          firstWaitlist.status = "booked";
          firstWaitlist.waitlistOrder = undefined as any;
          await this.bookingRepo.save(firstWaitlist);
          groupClass.bookedCount += 1;
          await this.classRepo.save(groupClass);

          if (firstWaitlist.member?.user) {
            await this.notificationService.send({
              userId: firstWaitlist.member.user.id,
              title: "候补补位成功",
              content: `${groupClass.name}有空位，您已自动补位成功！请按时参加`,
              type: "booking",
            });
          }
        }
      }
    }

    if (wasWaitlist) {
      const remaining = await this.bookingRepo.find({
        where: { groupClassId, status: "waitlist" },
        order: { waitlistOrder: "ASC" },
      });
      for (let i = 0; i < remaining.length; i++) {
        remaining[i].waitlistOrder = i + 1;
        await this.bookingRepo.save(remaining[i]);
      }
    }

    if (booking.member?.user) {
      const className = booking.groupClass?.name || "团课";
      await this.notificationService.send({
        userId: booking.member.user.id,
        title: "团课预约已取消",
        content: `您已取消${className}的预约`,
        type: "booking",
      });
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

  async sendClassReminders() {
    const now = new Date();
    const twoHoursLater = new Date(now.getTime() + 2 * 60 * 60 * 1000);

    const upcomingClasses = await this.classRepo
      .createQueryBuilder("gc")
      .where("gc.startTime > :now AND gc.startTime <= :twoHoursLater", { now, twoHoursLater })
      .andWhere("gc.status = :status", { status: "scheduled" })
      .getMany();

    for (const gc of upcomingClasses) {
      const bookings = await this.bookingRepo.find({
        where: { groupClassId: gc.id, status: "booked" },
        relations: ["member", "member.user"],
      });

      for (const booking of bookings) {
        if (booking.member?.user) {
          await this.notificationService.send({
            userId: booking.member.user.id,
            title: "团课即将开始",
            content: `${gc.name}将于${new Date(gc.startTime).toLocaleString("zh-CN")}开始，请准时参加`,
            type: "reminder",
          });
        }
      }
    }

    return { message: `已发送${upcomingClasses.length}个课程的提醒` };
  }
}
