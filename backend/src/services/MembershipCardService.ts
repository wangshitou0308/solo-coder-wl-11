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

    const now = new Date();
    const endDate = new Date(now);
    endDate.setDate(endDate.getDate() + cardType.durationDays);

    const card = this.cardRepo.create({
      memberId,
      cardTypeId,
      startDate: now.toISOString().split("T")[0],
      endDate: endDate.toISOString().split("T")[0],
      remainingTimes: cardType.totalTimes ?? null,
      balance: Number(cardType.price),
      status: "active",
    });
    return await this.cardRepo.save(card);
  }

  async renew(cardId: number) {
    const card = await this.cardRepo.findOne({ where: { id: cardId }, relations: ["cardType"] });
    if (!card) throw new Error("会员卡不存在");

    const now = new Date();
    const currentEnd = new Date(card.endDate);
    const startDate = currentEnd > now ? currentEnd : now;
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + card.cardType.durationDays);

    card.startDate = startDate.toISOString().split("T")[0];
    card.endDate = endDate.toISOString().split("T")[0];
    if (card.cardType.totalTimes !== null && card.cardType.totalTimes !== undefined) {
      card.remainingTimes = (card.remainingTimes ?? 0) + card.cardType.totalTimes;
    }
    card.balance = Number(card.balance) + Number(card.cardType.price);
    card.status = "active";
    return await this.cardRepo.save(card);
  }

  async findByMember(memberId: number) {
    return await this.cardRepo.find({
      where: { memberId },
      relations: ["cardType"],
      order: { createdAt: "DESC" },
    });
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
