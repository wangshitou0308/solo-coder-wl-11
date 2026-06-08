import { Repository, Between } from "typeorm";
import { AppDataSource } from "../data-source.js";
import { CheckIn } from "../entities/CheckIn.js";
import { MembershipCard } from "../entities/MembershipCard.js";
import { Member } from "../entities/Member.js";
import { MembershipCardService } from "./MembershipCardService.js";

export class CheckInService {
  private repo: Repository<CheckIn>;
  private cardRepo: Repository<MembershipCard>;
  private memberRepo: Repository<Member>;
  private cardService: MembershipCardService;

  constructor() {
    this.repo = AppDataSource.getRepository(CheckIn);
    this.cardRepo = AppDataSource.getRepository(MembershipCard);
    this.memberRepo = AppDataSource.getRepository(Member);
    this.cardService = new MembershipCardService();
  }

  async lookupMember(query: string) {
    const member = await this.memberRepo
      .createQueryBuilder("member")
      .leftJoinAndSelect("member.user", "user")
      .leftJoinAndSelect("member.membershipCards", "card", "card.status = :status", { status: "active" })
      .leftJoinAndSelect("card.cardType", "cardType")
      .where("user.phone = :query OR CAST(member.id AS CHAR) = :query", { query })
      .getOne();

    if (!member) throw new Error("未找到该会员");

    const today = new Date().toISOString().split("T")[0];
    const validCards = (member.membershipCards || []).filter(c => c.endDate >= today && c.status === "active");

    return {
      id: member.id,
      name: member.user.name,
      phone: member.user.phone,
      cards: validCards.map(c => ({
        id: c.id,
        cardTypeName: c.cardType.name,
        type: c.cardType.type,
        status: c.status,
        endDate: c.endDate,
        remainingTimes: c.remainingTimes,
        balance: c.balance,
      })),
      hasValidCard: validCards.length > 0,
    };
  }

  async checkIn(data: { memberId: number; membershipCardId?: number; checkInType: string; trainingType?: string; notes?: string }) {
    const member = await this.memberRepo.findOne({ where: { id: data.memberId } });
    if (!member) throw new Error("会员不存在");

    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);

    const existingCheckIn = await this.repo.findOne({
      where: {
        memberId: data.memberId,
        checkInTime: Between(startOfDay, endOfDay),
      },
    });
    if (existingCheckIn) {
      throw new Error("该会员今日已签到，不可重复签到");
    }

    if (data.membershipCardId) {
      const card = await this.cardService.validateCardForUse(data.membershipCardId);

      if (card.cardType.type === "count") {
        await this.cardService.deductTimes(card.id, 1);
      } else if (card.cardType.type === "stored_value") {
        throw new Error("储值卡不可用于签到，请使用时限卡或次卡");
      }
    } else {
      const memberCards = await this.cardRepo.find({
        where: { memberId: data.memberId },
        relations: ["cardType"],
      });

      const todayStr = new Date().toISOString().split("T")[0];
      const validTimeCard = memberCards.find(c =>
        c.status === "active" &&
        c.endDate >= todayStr &&
        c.cardType.type === "time"
      );

      if (!validTimeCard) {
        const validCountCard = memberCards.find(c =>
          c.status === "active" &&
          c.endDate >= todayStr &&
          c.cardType.type === "count" &&
          (c.remainingTimes ?? 0) > 0
        );

        if (!validCountCard) {
          throw new Error("无有效会员卡，无法签到");
        }

        await this.cardService.deductTimes(validCountCard.id, 1);
        data.membershipCardId = validCountCard.id;
      } else {
        data.membershipCardId = validTimeCard.id;
      }
    }

    const checkIn = this.repo.create({
      ...data,
      checkInTime: new Date(),
    });
    return await this.repo.save(checkIn);
  }

  async findToday() {
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);

    return await this.repo.find({
      where: {
        checkInTime: Between(startOfDay, endOfDay),
      },
      relations: ["member", "member.user", "membershipCard"],
      order: { checkInTime: "DESC" },
    });
  }

  async findByMember(memberId: number) {
    return await this.repo.find({
      where: { memberId },
      relations: ["membershipCard"],
      order: { checkInTime: "DESC" },
    });
  }

  async getTodayStats() {
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);

    const allCheckIns = await this.repo.find({
      where: {
        checkInTime: Between(startOfDay, endOfDay),
      },
    });

    return {
      total: allCheckIns.length,
      normal: allCheckIns.filter(c => c.checkInType === "normal").length,
      pt: allCheckIns.filter(c => c.trainingType === "pt" || c.checkInType === "pt").length,
      group: allCheckIns.filter(c => c.trainingType === "group" || c.checkInType === "group").length,
    };
  }
}
