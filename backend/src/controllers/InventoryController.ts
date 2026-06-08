import { Request, Response } from "express";
import { InventoryService } from "../services/InventoryService.js";

const inventoryService = new InventoryService();

export class InventoryController {
  static async listProducts(req: Request, res: Response) {
    try {
      const category = req.query.category as string | undefined;
      const result = await inventoryService.findAllProducts(category);
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async createProduct(req: Request, res: Response) {
    try {
      const result = await inventoryService.createProduct(req.body);
      res.status(201).json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async updateProduct(req: Request, res: Response) {
    try {
      const result = await inventoryService.updateProduct(Number(req.params.id), req.body);
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async deleteProduct(req: Request, res: Response) {
    try {
      const result = await inventoryService.deleteProduct(Number(req.params.id));
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async stockIn(req: Request, res: Response) {
    try {
      const result = await inventoryService.stockIn(req.body);
      res.status(201).json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async stockOut(req: Request, res: Response) {
    try {
      const result = await inventoryService.stockOut(req.body);
      res.status(201).json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async getStockRecords(req: Request, res: Response) {
    try {
      const result = await inventoryService.getStockRecords(Number(req.params.productId));
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }

  static async getLowStockProducts(req: Request, res: Response) {
    try {
      const result = await inventoryService.getLowStockProducts();
      res.json(result);
    } catch (err: any) {
      res.status(400).json({ message: err.message });
    }
  }
}
