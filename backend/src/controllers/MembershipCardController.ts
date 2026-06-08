import { Request, Response } from "express";
import { MembershipCardService } from "../services/MembershipCardService.js";

const cardService = new MembershipCardService();

export class MembershipCardController {
  static async listCardTypes(req: Request, res: Response) {
    try {
      const result = await cardService.findAllCardTypes();
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async createCardType(req: Request, res: Response) {
    try {
      const result = await cardService.createCardType(req.body);
      res.status(201).json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async updateCardType(req: Request, res: Response) {
    try {
      const result = await cardService.updateCardType(Number(req.params.id), req.body);
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async deleteCardType(req: Request, res: Response) {
    try {
      const result = await cardService.deleteCardType(Number(req.params.id));
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async purchase(req: Request, res: Response) {
    try {
      const { memberId, cardTypeId } = req.body;
      const result = await cardService.purchase(memberId, cardTypeId);
      res.status(201).json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async renew(req: Request, res: Response) {
    try {
      const result = await cardService.renew(Number(req.params.id));
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async freeze(req: Request, res: Response) {
    try {
      const result = await cardService.freeze(Number(req.params.id));
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async unfreeze(req: Request, res: Response) {
    try {
      const result = await cardService.unfreeze(Number(req.params.id));
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async getByMember(req: Request, res: Response) {
    try {
      const result = await cardService.findByMember(Number(req.params.memberId));
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async getActiveCards(req: Request, res: Response) {
    try {
      const result = await cardService.getActiveCardByMember(Number(req.params.memberId));
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }
}
