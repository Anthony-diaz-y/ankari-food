import { Column, Entity, PrimaryColumn } from "typeorm";

// Explicit column types: Vitest/esbuild emits no decorator metadata to infer them.
@Entity({ name: "categories" })
export class CategoryEntity {
  @PrimaryColumn({ type: "varchar", length: 40 })
  id!: string;

  @Column({ type: "varchar", length: 120 })
  name!: string;

  @Column({ type: "text" })
  description!: string;

  @Column({ type: "text" })
  image!: string;

  @Column({ name: "sort_order", type: "int", default: 0 })
  sortOrder!: number;
}
