import { Repository } from "typeorm";
import { AppDataSource } from "../data-source.js";
import { Notification } from "../entities/Notification.js";

export class NotificationService {
  private repo: Repository<Notification>;

  constructor() {
    this.repo = AppDataSource.getRepository(Notification);
  }

  async findByUser(userId: number, page: number = 1, pageSize: number = 20) {
    const [list, total] = await this.repo.findAndCount({
      where: { userId },
      order: { createdAt: "DESC" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });
    return { list, total, page, pageSize };
  }

  async send(data: { userId: number; title: string; content: string; type?: string }) {
    const notification = this.repo.create({
      ...data,
      type: data.type || "system",
    });
    return await this.repo.save(notification);
  }

  async markAsRead(id: number) {
    await this.repo.update(id, { isRead: true });
    return { message: "已标记为已读" };
  }

  async markAllAsRead(userId: number) {
    await this.repo.update({ userId, isRead: false }, { isRead: true });
    return { message: "全部已标记为已读" };
  }

  async getUnreadCount(userId: number) {
    const count = await this.repo.count({ where: { userId, isRead: false } });
    return { count };
  }
}
