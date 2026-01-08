import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
  Unique,
} from "typeorm";
import { Company } from "../../companies/entities/company.entity";
import { AccountCategory } from "../../account_categories/entities/account-category.entity";
import { GerencialPlanResult } from "./gerencial-plan-result.entity";

export enum GerencialPlanLineType {
  CATEGORY = "category",
  RESULT = "result",
}

@Entity("gerencial_plans")
@Unique(["company_id", "sequence"]) // Garante que não há sequências duplicadas por empresa
export class GerencialPlan {
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  createdAt: Date;

  @UpdateDateColumn({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  updatedAt: Date;

  @Column({ type: "int", nullable: false })
  company_id: number;

  @Column({ type: "int", nullable: false })
  sequence: number;

  @Column({
    type: "enum",
    enum: GerencialPlanLineType,
    nullable: false,
  })
  type: GerencialPlanLineType;

  @Column({ type: "int", nullable: true })
  account_category_id: number | null;

  @Column({ type: "varchar", length: 255, nullable: true })
  description: string | null;

  // Relacionamento com Company
  @ManyToOne(() => Company)
  @JoinColumn({ name: "company_id" })
  company: Company;

  // Relacionamento com AccountCategory (quando type = 'category')
  @ManyToOne(() => AccountCategory, { nullable: true })
  @JoinColumn({ name: "account_category_id" })
  accountCategory: AccountCategory | null;

  // Relacionamento com resultados (quando type = 'result')
  @OneToMany(() => GerencialPlanResult, (result) => result.gerencialPlan)
  results: GerencialPlanResult[];
}

