import { Request, Response } from "express";
import { GroupClassService } from "../services/GroupClassService.js";

const groupClassService = new GroupClassService();

export class GroupClassController {
  static async list(req: Request, res: Response) {
    try {
      const date = req.query.date as string | undefined;
      const result = await groupClassService.findAll(date);
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async create(req: Request, res: Response) {
    try {
      const result = await groupClassService.create(req.body);
      res.status(201).json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async update(req: Request, res: Response) {
    try {
      const result = await groupClassService.update(Number(req.params.id), req.body);
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async delete(req: Request, res: Response) {
    try {
      const result = await groupClassService.delete(Number(req.params.id));
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async book(req: Request, res: Response) {
    try {
      const { groupClassId, memberId } = req.body;
      const result = await groupClassService.book(groupClassId, memberId);
      res.status(201).json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async cancelBooking(req: Request, res: Response) {
    try {
      const { groupClassId, memberId } = req.body;
      const result = await groupClassService.cancelBooking(groupClassId, memberId);
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async getWaitlist(req: Request, res: Response) {
    try {
      const result = await groupClassService.getWaitlist(Number(req.params.classId));
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async sendReminders(req: Request, res: Response) {
    try {
      const result = await groupClassService.sendClassReminders();
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }
}
