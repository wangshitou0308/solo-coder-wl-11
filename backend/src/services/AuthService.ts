import { Repository } from "typeorm";
import bcrypt from "bcryptjs";
import { AppDataSource } from "../data-source.js";
import { User } from "../entities/User.js";
import { Member } from "../entities/Member.js";
import { generateToken, JwtPayload } from "../middleware/auth.js";

export class AuthService {
  private userRepo: Repository<User>;
  private memberRepo: Repository<Member>;

  constructor() {
    this.userRepo = AppDataSource.getRepository(User);
    this.memberRepo = AppDataSource.getRepository(Member);
  }

  async login(phone: string, password: string) {
    const user = await this.userRepo.findOne({ where: { phone } });
    if (!user) {
      throw new Error("手机号或密码错误");
    }
    if (!user.active) {
      throw new Error("账号已被禁用");
    }
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new Error("手机号或密码错误");
    }
    const payload: JwtPayload = { userId: user.id, role: user.role, phone: user.phone };
    const token = generateToken(payload);
    return { token, user: { id: user.id, phone: user.phone, name: user.name, role: user.role, avatar: user.avatar } };
  }

  async register(phone: string, password: string, name: string) {
    const existing = await this.userRepo.findOne({ where: { phone } });
    if (existing) {
      throw new Error("该手机号已注册");
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = this.userRepo.create({ phone, password: hashedPassword, name, role: "member" });
    const savedUser = await this.userRepo.save(user);
    const member = this.memberRepo.create({ userId: savedUser.id });
    await this.memberRepo.save(member);
    const payload: JwtPayload = { userId: savedUser.id, role: savedUser.role, phone: savedUser.phone };
    const token = generateToken(payload);
    return { token, user: { id: savedUser.id, phone: savedUser.phone, name: savedUser.name, role: savedUser.role } };
  }

  async getProfile(userId: number) {
    const user = await this.userRepo.findOne({
      where: { id: userId },
      relations: ["member", "trainer"],
    });
    if (!user) {
      throw new Error("用户不存在");
    }
    return user;
  }
}
