import { Repository, Between } from "typeorm";
import { AppDataSource } from "../data-source.js";
import { CheckIn } from "../entities/CheckIn.js";
import { MembershipCard } from "../entities/MembershipCard.js";

export class CheckInService {
  private repo: Repository<CheckIn>;
  private cardRepo: Repository<MembershipCard>;

  constructor() {
    this.repo = AppDataSource.getRepository(CheckIn);
    this.cardRepo = AppDataSource.getRepository(MembershipCard);
  }

  async checkIn(data: { memberId: number; membershipCardId?: number; checkInType: string; trainingType?: string; notes?: string }) {
    if (data.membershipCardId) {
      const card = await this.cardRepo.findOne({ where: { id: data.membershipCardId } });
      if (!card) throw new Error("会员卡不存在");
      if (card.status !== "active") throw new Error("会员卡已失效");
      if (card.remainingTimes !== null && card.remainingTimes !== undefined && card.remainingTimes <= 0) {
        throw new Error("会员卡课时已用完");
      }
      if (card.remainingTimes !== null && card.remainingTimes !== undefined) {
        card.remainingTimes -= 1;
        await this.cardRepo.save(card);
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
}
