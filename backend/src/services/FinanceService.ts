import { AppDataSource } from "../data-source.js";
import { MembershipCard } from "../entities/MembershipCard.js";
import { PTBooking } from "../entities/PTBooking.js";
import { GroupBooking } from "../entities/GroupBooking.js";
import { StockRecord } from "../entities/StockRecord.js";

export class FinanceService {
  async getRevenueSummary(startDate?: string, endDate?: string) {
    const cardRepo = AppDataSource.getRepository(MembershipCard);
    const ptRepo = AppDataSource.getRepository(PTBooking);
    const stockRepo = AppDataSource.getRepository(StockRecord);

    const cardQb = cardRepo.createQueryBuilder("card")
      .leftJoinAndSelect("card.cardType", "cardType");

    if (startDate && endDate) {
      cardQb.where("card.createdAt BETWEEN :start AND :end", { start: startDate, end: endDate });
    }

    const cards = await cardQb.getMany();
    const membershipRevenue = cards.reduce((sum, card) => sum + Number(card.balance), 0);

    const ptQb = ptRepo.createQueryBuilder("pt")
      .where("pt.status = :status", { status: "completed" });
    if (startDate && endDate) {
      ptQb.andWhere("pt.completedAt BETWEEN :start AND :end", { start: startDate, end: endDate });
    }
    const ptCount = await ptQb.getCount();

    const stockQb = stockRepo.createQueryBuilder("stock")
      .where("stock.type = :type", { type: "out" });
    if (startDate && endDate) {
      stockQb.andWhere("stock.createdAt BETWEEN :start AND :end", { start: startDate, end: endDate });
    }
    const stockRecords = await stockQb.getMany();
    const productRevenue = stockRecords.reduce((sum, r) => sum + Number(r.unitPrice) * r.quantity, 0);

    return {
      membershipRevenue,
      ptCount,
      productRevenue,
      totalRevenue: membershipRevenue + productRevenue,
    };
  }

  async getTrainerRanking(startDate?: string, endDate?: string) {
    const ptRepo = AppDataSource.getRepository(PTBooking);
    const qb = ptRepo.createQueryBuilder("pt")
      .leftJoinAndSelect("pt.trainer", "trainer")
      .leftJoinAndSelect("trainer.user", "user")
      .where("pt.status = :status", { status: "completed" });

    if (startDate && endDate) {
      qb.andWhere("pt.completedAt BETWEEN :start AND :end", { start: startDate, end: endDate });
    }

    const bookings = await qb.getMany();

    const rankingMap = new Map<number, { trainerId: number; name: string; count: number }>();
    for (const b of bookings) {
      const tid = b.trainerId;
      if (!rankingMap.has(tid)) {
        rankingMap.set(tid, { trainerId: tid, name: b.trainer?.user?.name || "未知", count: 0 });
      }
      rankingMap.get(tid)!.count += 1;
    }

    return Array.from(rankingMap.values()).sort((a, b) => b.count - a.count);
  }
}
