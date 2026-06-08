import { Repository } from "typeorm";
import { AppDataSource } from "../data-source.js";
import { Product } from "../entities/Product.js";
import { StockRecord } from "../entities/StockRecord.js";

export class InventoryService {
  private productRepo: Repository<Product>;
  private stockRecordRepo: Repository<StockRecord>;

  constructor() {
    this.productRepo = AppDataSource.getRepository(Product);
    this.stockRecordRepo = AppDataSource.getRepository(StockRecord);
  }

  async findAllProducts(category?: string) {
    const where = category ? { category } : {};
    return await this.productRepo.find({ where, order: { id: "ASC" } });
  }

  async createProduct(data: Partial<Product>) {
    const product = this.productRepo.create(data);
    return await this.productRepo.save(product);
  }

  async updateProduct(id: number, data: Partial<Product>) {
    const product = await this.productRepo.findOne({ where: { id } });
    if (!product) throw new Error("商品不存在");
    Object.assign(product, data);
    return await this.productRepo.save(product);
  }

  async deleteProduct(id: number) {
    const product = await this.productRepo.findOne({ where: { id } });
    if (!product) throw new Error("商品不存在");
    await this.productRepo.remove(product);
    return { message: "删除成功" };
  }

  async stockIn(data: { productId: number; quantity: number; unitPrice: number; notes?: string }) {
    const product = await this.productRepo.findOne({ where: { id: data.productId } });
    if (!product) throw new Error("商品不存在");

    product.stock += data.quantity;
    await this.productRepo.save(product);

    const record = this.stockRecordRepo.create({
      productId: data.productId,
      type: "in",
      quantity: data.quantity,
      unitPrice: data.unitPrice,
      notes: data.notes,
    });
    return await this.stockRecordRepo.save(record);
  }

  async stockOut(data: { productId: number; quantity: number; unitPrice: number; notes?: string }) {
    const product = await this.productRepo.findOne({ where: { id: data.productId } });
    if (!product) throw new Error("商品不存在");
    if (product.stock < data.quantity) throw new Error("库存不足");

    product.stock -= data.quantity;
    await this.productRepo.save(product);

    const record = this.stockRecordRepo.create({
      productId: data.productId,
      type: "out",
      quantity: data.quantity,
      unitPrice: data.unitPrice,
      notes: data.notes,
    });
    return await this.stockRecordRepo.save(record);
  }

  async getStockRecords(productId: number) {
    return await this.stockRecordRepo.find({
      where: { productId },
      order: { createdAt: "DESC" },
    });
  }

  async getLowStockProducts() {
    return await this.productRepo.createQueryBuilder("product")
      .where("product.stock <= product.minStock")
      .getMany();
  }
}
