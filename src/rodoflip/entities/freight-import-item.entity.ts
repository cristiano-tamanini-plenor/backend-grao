import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { FreightImport } from "./freight-import.entity";

export enum FreightImportItemStatus {
  PENDING = "pending",
  IMPORTED = "imported",
}

@Entity("freight_import_items")
export class FreightImportItem {
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  createdAt: Date;

  @UpdateDateColumn({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  updatedAt: Date;

  @Column({ type: "int", nullable: false })
  freight_import_id: number;

  @Column({ type: "varchar", length: 255, nullable: false, unique: true })
  sislogica_id: string;

  @Column({ type: "varchar", length: 255, nullable: true })
  cte_status: string;

  @Column({
    type: "enum",
    enum: FreightImportItemStatus,
    default: FreightImportItemStatus.PENDING,
  })
  import_status: FreightImportItemStatus;

  @Column({ type: "varchar", length: 255, nullable: true })
  marvee_id: string;

  @Column({ type: "varchar", length: 255, nullable: true })
  cte_type: string;

  @Column({ type: "varchar", length: 255, nullable: true })
  remessa_number: string;

  @Column({ type: "varchar", length: 255, nullable: true })
  customer: string;

  @Column({ type: "varchar", length: 255, nullable: true })
  cte_number: string;

  @Column({ type: "varchar", length: 255, nullable: true })
  cte_series: string;

  @Column({ type: "varchar", length: 255, nullable: true })
  cte_key: string;

  @Column({ type: "varchar", length: 50, nullable: true })
  cfop: string;

  @Column({ type: "decimal", precision: 10, scale: 2, nullable: true })
  cte_value: number;

  @Column({ type: "decimal", precision: 10, scale: 2, nullable: true })
  icms_value: number;

  @Column({ type: "date", nullable: true })
  generation_date: Date;

  @Column({ type: "varchar", length: 255, nullable: true })
  service: string;

  @Column({ type: "varchar", length: 18, nullable: true })
  cnpj_taker: string;

  @Column({ type: "varchar", length: 255, nullable: true })
  taker_name: string;

  @ManyToOne(() => FreightImport, (freightImport) => freightImport.items)
  @JoinColumn({ name: "freight_import_id" })
  freightImport: FreightImport;
}
