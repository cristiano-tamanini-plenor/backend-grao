import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { Company } from "../../companies/entities/company.entity";

@Entity("projects")
export class Project {
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  createdAt: Date;

  @UpdateDateColumn({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  updatedAt: Date;

  @Column({ type: "int", nullable: false })
  company_id: number;

  @Column({ type: "varchar", length: 255, nullable: false })
  nome: string;

  @Column({ type: "text", nullable: true })
  descricao_detalhada: string;

  @Column({ type: "date", nullable: false })
  data_inicial: Date;

  @Column({ type: "date", nullable: true })
  data_final: Date;

  @Column({ type: "boolean", default: true })
  status: boolean;

  @Column({ type: "varchar", length: 500, nullable: true })
  logomarca_url: string;

  @Column({ type: "varchar", length: 500, nullable: true })
  imagem_banner_url: string;

  @Column({ type: "varchar", length: 255, nullable: true })
  centro_custo_id: string;

  @ManyToOne(() => Company)
  @JoinColumn({ name: "company_id" })
  company: Company;
}

