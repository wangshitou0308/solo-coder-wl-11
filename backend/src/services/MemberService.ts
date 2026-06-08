import { Repository, Like } from "typeorm";
import { AppDataSource } from "../data-source.js";
import { Member } from "../entities/Member.js";
import { User } from "../entities/User.js";

export class MemberService {
  private memberRepo: Repository<Member>;
  private userRepo: Repository<User>;

  constructor() {
    this.memberRepo = AppDataSource.getRepository(Member);
    this.userRepo = AppDataSource.getRepository(User);
  }

  async findAll(page: number = 1, pageSize: number = 10, keyword?: string) {
    const qb = this.memberRepo.createQueryBuilder("member")
      .leftJoinAndSelect("member.user", "user");

    if (keyword) {
      qb.where("user.name LIKE :keyword OR user.phone LIKE :keyword", { keyword: `%${keyword}%` });
    }

    qb.orderBy("member.id", "DESC");
    const total = await qb.getCount();
    const list = await qb.skip((page - 1) * pageSize).take(pageSize).getMany();
    return { list, total, page, pageSize };
  }

  async findById(id: number) {
    const member = await this.memberRepo.findOne({
      where: { id },
      relations: ["user", "membershipCards", "membershipCards.cardType"],
    });
    if (!member) {
      throw new Error("会员不存在");
    }
    return member;
  }

  async create(data: Partial<Member> & { phone: string; password: string; name: string }) {
    const existing = await this.userRepo.findOne({ where: { phone: data.phone } });
    if (existing) {
      throw new Error("该手机号已注册");
    }
    const bcrypt = await import("bcryptjs");
    const hashedPassword = await bcrypt.default.hash(data.password, 10);
    const user = this.userRepo.create({
      phone: data.phone,
      password: hashedPassword,
      name: data.name,
      role: "member",
    });
    const savedUser = await this.userRepo.save(user);
    const member = this.memberRepo.create({
      userId: savedUser.id,
      gender: data.gender,
      birthday: data.birthday,
      emergencyContact: data.emergencyContact,
      emergencyPhone: data.emergencyPhone,
      notes: data.notes,
    });
    return await this.memberRepo.save(member);
  }

  async update(id: number, data: Partial<Member> & { name?: string; phone?: string }) {
    const member = await this.memberRepo.findOne({ where: { id } });
    if (!member) {
      throw new Error("会员不存在");
    }
    if (data.name || data.phone) {
      await this.userRepo.update(member.userId, {
        ...(data.name && { name: data.name }),
        ...(data.phone && { phone: data.phone }),
      });
    }
    Object.assign(member, {
      gender: data.gender ?? member.gender,
      birthday: data.birthday ?? member.birthday,
      emergencyContact: data.emergencyContact ?? member.emergencyContact,
      emergencyPhone: data.emergencyPhone ?? member.emergencyPhone,
      notes: data.notes ?? member.notes,
    });
    return await this.memberRepo.save(member);
  }

  async delete(id: number) {
    const member = await this.memberRepo.findOne({ where: { id } });
    if (!member) {
      throw new Error("会员不存在");
    }
    await this.userRepo.update(member.userId, { active: false });
    return { message: "会员已禁用" };
  }
}
