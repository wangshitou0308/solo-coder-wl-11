import { Request, Response } from "express";
import { PTBookingService } from "../services/PTBookingService.js";

const ptBookingService = new PTBookingService();

export class PTBookingController {
  static async book(req: Request, res: Response) {
    try {
      const result = await ptBookingService.book(req.body);
      res.status(201).json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async findByMember(req: Request, res: Response) {
    try {
      const result = await ptBookingService.findByMember(Number(req.params.memberId));
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async findByTrainer(req: Request, res: Response) {
    try {
      const result = await ptBookingService.findByTrainer(Number(req.params.trainerId));
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async complete(req: Request, res: Response) {
    try {
      const result = await ptBookingService.complete(Number(req.params.id), req.body);
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async cancel(req: Request, res: Response) {
    try {
      const result = await ptBookingService.cancel(Number(req.params.id));
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }
}
