import "reflect-metadata";
import { DataSource } from "typeorm";
import dotenv from "dotenv";
import { User } from "./entities/User.js";
import { Member } from "./entities/Member.js";
import { Trainer } from "./entities/Trainer.js";
import { CardType } from "./entities/CardType.js";
import { MembershipCard } from "./entities/MembershipCard.js";
import { BodyTest } from "./entities/BodyTest.js";
import { CheckIn } from "./entities/CheckIn.js";
import { Room } from "./entities/Room.js";
import { TrainerSchedule } from "./entities/TrainerSchedule.js";
import { PTBooking } from "./entities/PTBooking.js";
import { GroupClass } from "./entities/GroupClass.js";
import { GroupBooking } from "./entities/GroupBooking.js";
import { Notification } from "./entities/Notification.js";
import { Product } from "./entities/Product.js";
import { StockRecord } from "./entities/StockRecord.js";

dotenv.config();

export const AppDataSource = new DataSource({
  type: "postgres",
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 5432,
  username: process.env.DB_USERNAME || "postgres",
  password: process.env.DB_PASSWORD || "postgres",
  database: process.env.DB_DATABASE || "gym_management",
  synchronize: true,
  logging: false,
  entities: [User, Member, Trainer, CardType, MembershipCard, BodyTest, CheckIn, Room, TrainerSchedule, PTBooking, GroupClass, GroupBooking, Notification, Product, StockRecord],
  migrations: [],
  subscribers: [],
});
