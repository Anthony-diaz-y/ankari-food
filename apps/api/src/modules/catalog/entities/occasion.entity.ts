import { Column, Entity, PrimaryColumn } from "typeorm";

@Entity({ name: "occasions" })
export class OccasionEntity {
  @PrimaryColumn({ type: "varchar", length: 40 })
  id!: string;

  @Column({ type: "varchar", length: 120 })
  name!: string;

  @Column({ name: "sort_order", type: "int", default: 0 })
  sortOrder!: number;
}
