import { Request, Response } from "express";
import { TrainerService } from "../services/TrainerService.js";

const trainerService = new TrainerService();

export class TrainerController {
  static async list(req: Request, res: Response) {
    try {
      const result = await trainerService.findAll();
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async getById(req: Request, res: Response) {
    try {
      const result = await trainerService.findById(Number(req.params.id));
      res.json(result);
    } catch (err: any) {
      res.status(404).json({ message: err.message });
    }
  }

  static async createSchedule(req: Request, res: Response) {
    try {
      const result = await trainerService.createSchedule(req.body);
      res.status(201).json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async updateSchedule(req: Request, res: Response) {
    try {
      const result = await trainerService.updateSchedule(Number(req.params.scheduleId), req.body);
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async deleteSchedule(req: Request, res: Response) {
    try {
      const result = await trainerService.deleteSchedule(Number(req.params.scheduleId));
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async getAvailableSlots(req: Request, res: Response) {
    try {
      const { trainerId, date } = req.params;
      const result = await trainerService.getAvailableSlots(Number(trainerId), date);
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async getSchedules(req: Request, res: Response) {
    try {
      const result = await trainerService.getSchedules(Number(req.params.trainerId));
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }
}
