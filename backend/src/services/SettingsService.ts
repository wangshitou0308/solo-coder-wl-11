import { Repository } from "typeorm";
import { AppDataSource } from "../data-source.js";
import { User } from "../entities/User.js";

const ROLES = [
  { key: "admin", label: "管理员", permissions: ["all"] },
  { key: "trainer", label: "教练", permissions: ["pt_booking", "body_test", "group_class", "schedule", "check_in"] },
  { key: "consultant", label: "会籍顾问", permissions: ["member", "membership_card", "check_in", "finance"] },
  { key: "member", label: "会员", permissions: ["profile", "booking", "check_in"] },
];

const SYSTEM_CONFIG = {
  gymName: "健身管理中心",
  checkInReminder: true,
  membershipExpiryWarning: 7,
  ptBookingAdvanceDays: 7,
  groupClassBookingOpenHours: 48,
};

export class SettingsService {
  private userRepo: Repository<User>;

  constructor() {
    this.userRepo = AppDataSource.getRepository(User);
  }

  getRoles() {
    return ROLES;
  }

  async updateRole(userId: number, role: string) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new Error("用户不存在");
    user.role = role;
    return await this.userRepo.save(user);
  }

  getSystemConfig() {
    return SYSTEM_CONFIG;
  }

  updateSystemConfig(config: Partial<typeof SYSTEM_CONFIG>) {
    Object.assign(SYSTEM_CONFIG, config);
    return SYSTEM_CONFIG;
  }
}
