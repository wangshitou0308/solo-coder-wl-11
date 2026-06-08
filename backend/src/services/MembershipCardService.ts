import { Repository, LessThan } from "typeorm";
import { AppDataSource } from "../data-source.js";
import { MembershipCard } from "../entities/MembershipCard.js";
import { CardType } from "../entities/CardType.js";

export class MembershipCardService {
  private cardRepo: Repository<MembershipCard>;
  private cardTypeRepo: Repository<CardType>;

  constructor() {
    this.cardRepo = AppDataSource.getRepository(MembershipCard);
    this.cardTypeRepo = AppDataSource.getRepository(CardType);
  }

  async findAllCardTypes() {
    return await this.cardTypeRepo.find({ where: { active: true } });
  }

  async createCardType(data: Partial<CardType>) {
    const cardType = this.cardTypeRepo.create(data);
    return await this.cardTypeRepo.save(cardType);
  }

  async updateCardType(id: number, data: Partial<CardType>) {
    const cardType = await this.cardTypeRepo.findOne({ where: { id } });
    if (!cardType) throw new Error("卡种不存在");
    Object.assign(cardType, data);
    return await this.cardTypeRepo.save(cardType);
  }

  async deleteCardType(id: number) {
    await this.cardTypeRepo.update(id, { active: false });
    return { message: "卡种已停用" };
  }

  async purchase(memberId: number, cardTypeId: number) {
    const cardType = await this.cardTypeRepo.findOne({ where: { id: cardTypeId } });
    if (!cardType) throw new Error("卡种不存在");
    if (!cardType.active) throw new Error("该卡种已停用，无法购买");

    const now = new Date();
    const endDate = new Date(now);
    endDate.setDate(endDate.getDate() + cardType.durationDays);

    const card = this.cardRepo.create({
      memberId,
      cardTypeId,
      startDate: now.toISOString().split("T")[0],
      endDate: endDate.toISOString().split("T")[0],
      remainingTimes: cardType.type === "count" ? (cardType.totalTimes ?? 0) : null,
      balance: cardType.type === "stored_value" ? Number(cardType.price) : 0,
      status: "active",
    });
    return await this.cardRepo.save(card);
  }

  async renew(cardId: number) {
    const card = await this.cardRepo.findOne({ where: { id: cardId }, relations: ["cardType"] });
    if (!card) throw new Error("会员卡不存在");
    if (card.status === "frozen") throw new Error("冻结卡不可续费，请先解冻");

    const now = new Date();
    const currentEnd = new Date(card.endDate);
    const startDate = currentEnd > now ? currentEnd : now;
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + card.cardType.durationDays);

    card.startDate = startDate.toISOString().split("T")[0];
    card.endDate = endDate.toISOString().split("T")[0];
    if (card.cardType.type === "count" && card.cardType.totalTimes !== null && card.cardType.totalTimes !== undefined) {
      card.remainingTimes = (card.remainingTimes ?? 0) + card.cardType.totalTimes;
    }
    if (card.cardType.type === "stored_value") {
      card.balance = Number(card.balance) + Number(card.cardType.price);
    }
    card.status = "active";
    return await this.cardRepo.save(card);
  }

  async freeze(cardId: number) {
    const card = await this.cardRepo.findOne({ where: { id: cardId } });
    if (!card) throw new Error("会员卡不存在");
    if (card.status !== "active") throw new Error("仅有效卡可冻结");
    card.status = "frozen";
    return await this.cardRepo.save(card);
  }

  async unfreeze(cardId: number) {
    const card = await this.cardRepo.findOne({ where: { id: cardId }, relations: ["cardType"] });
    if (!card) throw new Error("会员卡不存在");
    if (card.status !== "frozen") throw new Error("仅冻结卡可解冻");

    const today = new Date().toISOString().split("T")[0];
    if (card.endDate < today) {
      card.status = "expired";
    } else {
      card.status = "active";
    }
    return await this.cardRepo.save(card);
  }

  async findByMember(memberId: number) {
    return await this.cardRepo.find({
      where: { memberId },
      relations: ["cardType"],
      order: { createdAt: "DESC" },
    });
  }

  async findById(id: number) {
    const card = await this.cardRepo.findOne({
      where: { id },
      relations: ["cardType"],
    });
    if (!card) throw new Error("会员卡不存在");
    return card;
  }

  async getActiveCardByMember(memberId: number) {
    const today = new Date().toISOString().split("T")[0];
    return await this.cardRepo.find({
      where: { memberId, status: "active" },
      relations: ["cardType"],
    }).then(cards => cards.filter(c => c.endDate >= today));
  }

  async validateCardForUse(cardId: number): Promise<MembershipCard> {
    const card = await this.cardRepo.findOne({ where: { id: cardId }, relations: ["cardType"] });
    if (!card) throw new Error("会员卡不存在");

    const today = new Date().toISOString().split("T")[0];
    if (card.status === "frozen") throw new Error("会员卡已冻结，不可使用");
    if (card.status === "expired" || card.endDate < today) throw new Error("会员卡已过期，不可使用");
    if (card.status !== "active") throw new Error("会员卡状态异常，不可使用");

    if (card.cardType.type === "count") {
      if (card.remainingTimes === null || card.remainingTimes <= 0) {
        throw new Error("次卡剩余次数不足");
      }
    }
    if (card.cardType.type === "stored_value") {
      if (Number(card.balance) <= 0) {
        throw new Error("储值卡余额不足");
      }
    }

    return card;
  }

  async deductTimes(cardId: number, times: number = 1) {
    const card = await this.cardRepo.findOne({ where: { id: cardId }, relations: ["cardType"] });
    if (!card) throw new Error("会员卡不存在");
    if (card.cardType.type !== "count") throw new Error("仅次卡可扣次数");
    if ((card.remainingTimes ?? 0) < times) throw new Error("剩余次数不足");

    card.remainingTimes = (card.remainingTimes ?? 0) - times;
    if (card.remainingTimes <= 0) {
      card.status = "used_up";
    }
    return await this.cardRepo.save(card);
  }

  async deductBalance(cardId: number, amount: number) {
    const card = await this.cardRepo.findOne({ where: { id: cardId }, relations: ["cardType"] });
    if (!card) throw new Error("会员卡不存在");
    if (card.cardType.type !== "stored_value") throw new Error("仅储值卡可扣余额");
    if (Number(card.balance) < amount) throw new Error("储值卡余额不足");

    card.balance = Number(card.balance) - amount;
    return await this.cardRepo.save(card);
  }

  async updateExpiredCards() {
    const today = new Date().toISOString().split("T")[0];
    await this.cardRepo.createQueryBuilder()
      .update(MembershipCard)
      .set({ status: "expired" })
      .where("endDate < :today AND status = :status", { today, status: "active" })
      .execute();
  }
}
