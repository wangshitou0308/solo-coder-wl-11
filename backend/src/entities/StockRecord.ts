import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { Product } from "./Product.js";

@Entity("stock_records")
export class StockRecord {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: "product_id" })
  productId: number;

  @Column({ length: 20 })
  type: string;

  @Column()
  quantity: number;

  @Column({ name: "unit_price", type: "decimal", precision: 10, scale: 2 })
  unitPrice: number;

  @Column({ type: "text", nullable: true })
  notes: string;

  @CreateDateColumn({ name: "created_at" })
  createdAt: Date;

  @ManyToOne(() => Product, (product) => product.stockRecords)
  @JoinColumn({ name: "product_id" })
  product: Product;
}
