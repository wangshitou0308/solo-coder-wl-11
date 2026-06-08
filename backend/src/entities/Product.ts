import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import { StockRecord } from "./StockRecord.js";

@Entity("products")
export class Product {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100 })
  name: string;

  @Column({ length: 50 })
  category: string;

  @Column({ length: 50, nullable: true })
  sku: string;

  @Column({ default: 0 })
  stock: number;

  @Column({ name: "min_stock", default: 0 })
  minStock: number;

  @Column({ type: "decimal", precision: 10, scale: 2 })
  price: number;

  @Column({ length: 20, nullable: true })
  unit: string;

  @OneToMany(() => StockRecord, (record) => record.product)
  stockRecords: StockRecord[];
}
