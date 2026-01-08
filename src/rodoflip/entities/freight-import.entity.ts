import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from "typeorm";
import { Company } from "../../companies/entities/company.entity";
import { FreightImportItem } from "./freight-import-item.entity";

export enum FreightImportStatus {
  PENDING = "pending",
  IMPORTED = "imported",
}

@Entity("freight_imports")
export class FreightImport {
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  createdAt: Date;

  @UpdateDateColumn({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  updatedAt: Date;

  @Column({ type: "int", nullable: false })
  company_id: number;

  @Column({ type: "timestamp", nullable: false })
  import_date: Date;

  @Column({ type: "int", nullable: false })
  user_id: number;

  @Column({ type: "varchar", length: 500, nullable: false })
  file_url: string;

  @Column({
    type: "enum",
    enum: FreightImportStatus,
    default: FreightImportStatus.PENDING,
  })
  status: FreightImportStatus;

  @ManyToOne(() => Company)
  @JoinColumn({ name: "company_id" })
  company: Company;

  @OneToMany(() => FreightImportItem, (item) => item.freightImport)
  items: FreightImportItem[];
}
