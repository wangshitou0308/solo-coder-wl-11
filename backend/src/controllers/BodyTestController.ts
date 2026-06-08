import { Request, Response } from "express";
import { BodyTestService } from "../services/BodyTestService.js";

const bodyTestService = new BodyTestService();

export class BodyTestController {
  static async create(req: Request, res: Response) {
    try {
      const result = await bodyTestService.create(req.body);
      res.status(201).json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async getByMember(req: Request, res: Response) {
    try {
      const result = await bodyTestService.findByMember(Number(req.params.memberId));
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async getTrend(req: Request, res: Response) {
    try {
      const result = await bodyTestService.getTrend(Number(req.params.memberId));
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async delete(req: Request, res: Response) {
    try {
      const result = await bodyTestService.delete(Number(req.params.id));
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }
}
