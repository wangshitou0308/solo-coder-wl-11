import { Request, Response } from "express";
import { SettingsService } from "../services/SettingsService.js";

const settingsService = new SettingsService();

export class SettingsController {
  static async getRoles(req: Request, res: Response) {
    try {
      const result = settingsService.getRoles();
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async updateRole(req: Request, res: Response) {
    try {
      const { userId, role } = req.body;
      const result = await settingsService.updateRole(userId, role);
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async getSystemConfig(req: Request, res: Response) {
    try {
      const result = settingsService.getSystemConfig();
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async updateSystemConfig(req: Request, res: Response) {
    try {
      const result = settingsService.updateSystemConfig(req.body);
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }
}
