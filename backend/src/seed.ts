import "reflect-metadata";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import { AppDataSource } from "./data-source.js";
import { User } from "./entities/User.js";
import { Member } from "./entities/Member.js";
import { Trainer } from "./entities/Trainer.js";
import { CardType } from "./entities/CardType.js";
import { Room } from "./entities/Room.js";
import { Product } from "./entities/Product.js";

dotenv.config();

async function seed() {
  await AppDataSource.initialize();
  console.log("数据库连接成功，开始播种数据...");

  const userRepo = AppDataSource.getRepository(User);
  const memberRepo = AppDataSource.getRepository(Member);
  const trainerRepo = AppDataSource.getRepository(Trainer);
  const cardTypeRepo = AppDataSource.getRepository(CardType);
  const roomRepo = AppDataSource.getRepository(Room);
  const productRepo = AppDataSource.getRepository(Product);

  const existingAdmin = await userRepo.findOne({ where: { phone: "admin" } });
  if (existingAdmin) {
    console.log("种子数据已存在，跳过播种");
    process.exit(0);
  }

  const hashedPassword = await bcrypt.hash("123456", 10);

  const admin = userRepo.create({
    phone: "admin",
    password: hashedPassword,
    name: "系统管理员",
    role: "admin",
    active: true,
  });
  await userRepo.save(admin);
  console.log("创建管理员: admin/123456");

  const trainerUsers = [];
  const trainerData = [
    { phone: "13800000001", name: "李教练", specialties: ["力量训练", "体能训练"], certifications: ["NSCA-CPT", "ACE"], bio: "10年力量训练经验，擅长增肌减脂", rating: 4.8 },
    { phone: "13800000002", name: "王教练", specialties: ["瑜伽", "普拉提"], certifications: ["RYT-500", "PMA-CPT"], bio: "8年瑜伽教学经验，专注于身心平衡", rating: 4.6 },
  ];

  for (const td of trainerData) {
    const user = userRepo.create({
      phone: td.phone,
      password: hashedPassword,
      name: td.name,
      role: "trainer",
      active: true,
    });
    const savedUser = await userRepo.save(user);

    const trainer = trainerRepo.create({
      userId: savedUser.id,
      specialties: td.specialties,
      certifications: td.certifications,
      bio: td.bio,
      rating: td.rating,
    });
    await trainerRepo.save(trainer);
    trainerUsers.push(savedUser);
    console.log(`创建教练: ${td.phone}/123456`);
  }

  const consultantData = [
    { phone: "13800000003", name: "张顾问" },
    { phone: "13800000004", name: "赵顾问" },
  ];

  for (const cd of consultantData) {
    const user = userRepo.create({
      phone: cd.phone,
      password: hashedPassword,
      name: cd.name,
      role: "consultant",
      active: true,
    });
    await userRepo.save(user);
    console.log(`创建会籍顾问: ${cd.phone}/123456`);
  }

  const memberData = [
    { phone: "13900000001", name: "刘会员", gender: "男", birthday: "1990-05-15", emergencyContact: "刘父", emergencyPhone: "13700000001" },
    { phone: "13900000002", name: "陈会员", gender: "女", birthday: "1995-08-20", emergencyContact: "陈母", emergencyPhone: "13700000002" },
    { phone: "13900000003", name: "周会员", gender: "男", birthday: "1988-12-01", emergencyContact: "周妻", emergencyPhone: "13700000003" },
    { phone: "13900000004", name: "吴会员", gender: "女", birthday: "1992-03-10", emergencyContact: "吴父", emergencyPhone: "13700000004" },
    { phone: "13900000005", name: "孙会员", gender: "男", birthday: "2000-07-25", emergencyContact: "孙母", emergencyPhone: "13700000005" },
  ];

  for (const md of memberData) {
    const user = userRepo.create({
      phone: md.phone,
      password: hashedPassword,
      name: md.name,
      role: "member",
      active: true,
    });
    const savedUser = await userRepo.save(user);

    const member = memberRepo.create({
      userId: savedUser.id,
      gender: md.gender,
      birthday: md.birthday,
      emergencyContact: md.emergencyContact,
      emergencyPhone: md.emergencyPhone,
    });
    await memberRepo.save(member);
    console.log(`创建会员: ${md.phone}/123456`);
  }

  const cardTypes = [
    { name: "月卡", type: "time", price: 299, durationDays: 30, totalTimes: undefined, description: "30天不限次使用", active: true },
    { name: "季卡", type: "time", price: 799, durationDays: 90, totalTimes: undefined, description: "90天不限次使用", active: true },
    { name: "年卡", type: "time", price: 2599, durationDays: 365, totalTimes: undefined, description: "365天不限次使用", active: true },
    { name: "10次卡", type: "count", price: 399, durationDays: 180, totalTimes: 10, description: "180天内10次使用", active: true },
    { name: "30次卡", type: "count", price: 999, durationDays: 365, totalTimes: 30, description: "365天内30次使用", active: true },
    { name: "私教10节", type: "pt", price: 2999, durationDays: 180, totalTimes: 10, description: "180天内10节私教课", active: true },
    { name: "私教30节", type: "pt", price: 7999, durationDays: 365, totalTimes: 30, description: "365天内30节私教课", active: true },
  ];

  for (const ct of cardTypes) {
    const cardType = cardTypeRepo.create(ct);
    await cardTypeRepo.save(cardType);
  }
  console.log("创建卡种模板");

  const rooms = [
    { name: "器械区", capacity: 50, type: "gym" },
    { name: "瑜伽房", capacity: 20, type: "yoga" },
    { name: "动感单车房", capacity: 30, type: "cycling" },
    { name: "私教区A", capacity: 2, type: "pt" },
    { name: "私教区B", capacity: 2, type: "pt" },
    { name: "操房", capacity: 40, type: "aerobics" },
  ];

  for (const r of rooms) {
    const room = roomRepo.create(r);
    await roomRepo.save(room);
  }
  console.log("创建教室");

  const products = [
    { name: "蛋白粉", category: "补剂", sku: "SUP-001", stock: 100, minStock: 20, price: 199, unit: "罐" },
    { name: "肌酸", category: "补剂", sku: "SUP-002", stock: 80, minStock: 15, price: 149, unit: "瓶" },
    { name: "运动水壶", category: "装备", sku: "EQ-001", stock: 50, minStock: 10, price: 59, unit: "个" },
    { name: "瑜伽垫", category: "装备", sku: "EQ-002", stock: 30, minStock: 5, price: 89, unit: "张" },
    { name: "运动毛巾", category: "装备", sku: "EQ-003", stock: 200, minStock: 30, price: 29, unit: "条" },
  ];

  for (const p of products) {
    const product = productRepo.create(p);
    await productRepo.save(product);
  }
  console.log("创建商品");

  console.log("种子数据播种完成！");
  process.exit(0);
}

seed().catch((err) => {
  console.error("播种失败:", err);
  process.exit(1);
});
