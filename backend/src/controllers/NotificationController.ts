import { Request, Response } from "express";
import { NotificationService } from "../services/NotificationService.js";

const notificationService = new NotificationService();

export class NotificationController {
  static async list(req: Request, res: Response) {
    try {
      const page = Number(req.query.page) || 1;
      const pageSize = Number(req.query.pageSize) || 20;
      const result = await notificationService.findByUser(req.user!.userId, page, pageSize);
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async send(req: Request, res: Response) {
    try {
      const result = await notificationService.send(req.body);
      res.status(201).json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async markAsRead(req: Request, res: Response) {
    try {
      const result = await notificationService.markAsRead(Number(req.params.id));
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async markAllAsRead(req: Request, res: Response) {
    try {
      const result = await notificationService.markAllAsRead(req.user!.userId);
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async getUnreadCount(req: Request, res: Response) {
    try {
      const result = await notificationService.getUnreadCount(req.user!.userId);
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }
}
