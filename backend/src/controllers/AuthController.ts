import { Request, Response } from "express";
import { AuthService } from "../services/AuthService.js";

const authService = new AuthService();

export class AuthController {
  static async login(req: Request, res: Response) {
    try {
      const { phone, password } = req.body;
      if (!phone || !password) {
        res.status(400).json({ message: "手机号和密码不能为空" });
        return;
      }
      const result = await authService.login(phone, password);
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async register(req: Request, res: Response) {
    try {
      const { phone, password, name } = req.body;
      if (!phone || !password || !name) {
        res.status(400).json({ message: "手机号、密码和姓名不能为空" });
        return;
      }
      const result = await authService.register(phone, password, name);
      res.status(201).json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async profile(req: Request, res: Response) {
    try {
      const result = await authService.getProfile(req.user!.userId);
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }
}
