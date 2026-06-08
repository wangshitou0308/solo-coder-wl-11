import { Request, Response } from "express";
import { FinanceService } from "../services/FinanceService.js";

const financeService = new FinanceService();

export class FinanceController {
  static async getRevenueSummary(req: Request, res: Response) {
    try {
      const { startDate, endDate } = req.query;
      const result = await financeService.getRevenueSummary(
        startDate as string | undefined,
        endDate as string | undefined,
      );
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async getTrainerRanking(req: Request, res: Response) {
    try {
      const { startDate, endDate } = req.query;
      const result = await financeService.getTrainerRanking(
        startDate as string | undefined,
        endDate as string | undefined,
      );
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }
}
