import { orderStatuses, type OrderStatus } from "@ankari/contracts";
import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from "typeorm";

@Entity({ name: "order_requests" })
export class OrderRequestEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "customer_name", type: "varchar", length: 100 })
  customerName!: string;

  @Column({ type: "varchar", length: 20 })
  phone!: string;

  @Column({ name: "product_id", type: "uuid" })
  productId!: string;

  /** Snapshot: the product name at the time of the request. */
  @Column({ name: "product_name", type: "varchar", length: 120 })
  productName!: string;

  @Column({ type: "int" })
  quantity!: number;

  /** Calendar date (YYYY-MM-DD), kept as a string to avoid timezone shifts. */
  @Column({ name: "desired_date", type: "date" })
  desiredDate!: string;

  @Column({ type: "text", nullable: true })
  notes!: string | null;

  @Column({
    type: "enum",
    enum: orderStatuses,
    enumName: "order_status",
    default: "pending",
  })
  status!: OrderStatus;

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt!: Date;
}
