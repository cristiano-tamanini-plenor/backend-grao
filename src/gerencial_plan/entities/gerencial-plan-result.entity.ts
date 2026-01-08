import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";
import { GerencialPlan } from "./gerencial-plan.entity";
import { AccountCategory } from "../../account_categories/entities/account-category.entity";

@Entity("gerencial_plan_results")
export class GerencialPlanResult {
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  createdAt: Date;

  @UpdateDateColumn({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  updatedAt: Date;

  @Column({ type: "int", nullable: false })
  gerencial_plan_id: number;

  @Column({ type: "int", nullable: false })
  account_category_id: number;

  // Relacionamento com GerencialPlan (linha do tipo 'result')
  @ManyToOne(() => GerencialPlan, (plan) => plan.results, {
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "gerencial_plan_id" })
  gerencialPlan: GerencialPlan;

  // Relacionamento com AccountCategory (categoria que compõe o resultado)
  @ManyToOne(() => AccountCategory)
  @JoinColumn({ name: "account_category_id" })
  accountCategory: AccountCategory;
}

