import { Repository } from "typeorm";
import { AppDataSource } from "../data-source.js";
import { BodyTest } from "../entities/BodyTest.js";

export class BodyTestService {
  private repo: Repository<BodyTest>;

  constructor() {
    this.repo = AppDataSource.getRepository(BodyTest);
  }

  async create(data: Partial<BodyTest>) {
    const record = this.repo.create(data);
    return await this.repo.save(record);
  }

  async findByMember(memberId: number) {
    return await this.repo.find({
      where: { memberId },
      relations: ["trainer", "trainer.user"],
      order: { testDate: "DESC" },
    });
  }

  async getTrend(memberId: number) {
    const records = await this.repo.find({
      where: { memberId },
      order: { testDate: "ASC" },
      select: ["id", "testDate", "height", "weight", "bodyFat", "muscleMass", "chest", "waist", "hip", "arm"],
    });
    return records;
  }

  async delete(id: number) {
    const record = await this.repo.findOne({ where: { id } });
    if (!record) {
      throw new Error("体测记录不存在");
    }
    await this.repo.remove(record);
    return { message: "删除成功" };
  }
}
