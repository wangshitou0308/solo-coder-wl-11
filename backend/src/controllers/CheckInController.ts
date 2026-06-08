import { Request, Response } from "express";
import { CheckInService } from "../services/CheckInService.js";

const checkInService = new CheckInService();

export class CheckInController {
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
}
