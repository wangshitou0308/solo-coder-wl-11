import { Repository } from "typeorm";
import { AppDataSource } from "../data-source.js";
import { Trainer } from "../entities/Trainer.js";
import { TrainerSchedule } from "../entities/TrainerSchedule.js";

export class TrainerService {
  private trainerRepo: Repository<Trainer>;
  private scheduleRepo: Repository<TrainerSchedule>;

  constructor() {
    this.trainerRepo = AppDataSource.getRepository(Trainer);
    this.scheduleRepo = AppDataSource.getRepository(TrainerSchedule);
  }

  async findAll() {
    return await this.trainerRepo.find({ relations: ["user"] });
  }

  async findById(id: number) {
    const trainer = await this.trainerRepo.findOne({
      where: { id },
      relations: ["user"],
    });
    if (!trainer) throw new Error("教练不存在");
    return trainer;
  }

  async createSchedule(data: Partial<TrainerSchedule>) {
    const schedule = this.scheduleRepo.create(data);
    return await this.scheduleRepo.save(schedule);
  }

  async updateSchedule(id: number, data: Partial<TrainerSchedule>) {
    const schedule = await this.scheduleRepo.findOne({ where: { id } });
    if (!schedule) throw new Error("排班不存在");
    Object.assign(schedule, data);
    return await this.scheduleRepo.save(schedule);
  }

  async deleteSchedule(id: number) {
    const schedule = await this.scheduleRepo.findOne({ where: { id } });
    if (!schedule) throw new Error("排班不存在");
    await this.scheduleRepo.remove(schedule);
    return { message: "删除成功" };
  }

  async getAvailableSlots(trainerId: number, date: string) {
    const schedules = await this.scheduleRepo.find({
      where: { trainerId, date, isAvailable: true },
      order: { startTime: "ASC" },
    });
    return schedules;
  }

  async getSchedules(trainerId: number) {
    return await this.scheduleRepo.find({
      where: { trainerId },
      order: { date: "DESC", startTime: "ASC" },
    });
  }
}
