import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { numericTransformer } from "../../../common/database/numeric.transformer";

@Entity({ name: "products" })
export class ProductEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "varchar", length: 120, unique: true })
  slug!: string;

  @Column({ type: "varchar", length: 120 })
  name!: string;

  @Column({ name: "category_id", type: "varchar", length: 40 })
  categoryId!: string;

  @Column({ type: "text" })
  description!: string;

  @Column({ type: "text" })
  detail!: string;

  @Column({ type: "text", array: true })
  includes!: string[];

  @Column({ type: "text", array: true })
  notes!: string[];

  @Column({
    type: "numeric",
    precision: 10,
    scale: 2,
    transformer: numericTransformer,
  })
  price!: number;

  @Column({
    name: "compare_price",
    type: "numeric",
    precision: 10,
    scale: 2,
    nullable: true,
    transformer: numericTransformer,
  })
  comparePrice!: number | null;

  @Column({ type: "varchar", length: 60 })
  unit!: string;

  @Column({ type: "text", array: true })
  images!: string[];

  @Column({ type: "text", array: true })
  occasions!: string[];

  @Column({ type: "boolean", default: false })
  favorite!: boolean;

  @Column({ name: "is_active", type: "boolean", default: true })
  isActive!: boolean;

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz" })
  updatedAt!: Date;
}
