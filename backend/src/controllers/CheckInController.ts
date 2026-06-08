import { Request, Response } from "express";
import { CheckInService } from "../services/CheckInService.js";

const checkInService = new CheckInService();

export class CheckInController {
  static async lookupMember(req: Request, res: Response) {
    try {
      const query = req.query.q as string;
      if (!query) throw new Error("请输入手机号或会员ID");
      const result = await checkInService.lookupMember(query);
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async checkIn(req: Request, res: Response) {
    try {
      const result = await checkInService.checkIn(req.body);
      res.status(201).json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async findToday(req: Request, res: Response) {
    try {
      const result = await checkInService.findToday();
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async findByMember(req: Request, res: Response) {
    try {
      const result = await checkInService.findByMember(Number(req.params.memberId));
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async getTodayStats(req: Request, res: Response) {
    try {
      const result = await checkInService.getTodayStats();
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }
}
