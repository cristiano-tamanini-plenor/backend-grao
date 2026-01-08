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
import { AccountCategoryMarvee } from "../../account_category_marvee/entities/account-category-marvee.entity";

export enum AccountCategoryLevel {
  PRIMARY = "primary",
  SECONDARY = "secondary",
  TERTIARY = "tertiary",
}

export enum AccountCategoryType {
  CREDIT = "credit",
  DEBIT = "debit",
}

@Entity("account_categories")
export class AccountCategory {
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  createdAt: Date;

  @UpdateDateColumn({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  updatedAt: Date;

  @Column({ type: "int", nullable: false })
  company_id: number;

  @Column({ type: "int", nullable: true })
  account_category_father_id: number | null;

  @Column({ type: "varchar", length: 255, nullable: true })
  structure: string | null;

  @Column({ type: "text", nullable: true })
  description: string | null;

  @Column({ type: "boolean", default: true, nullable: false })
  status: boolean;

  @Column({
    type: "enum",
    enum: AccountCategoryLevel,
    nullable: false,
  })
  level: AccountCategoryLevel;

  @Column({
    type: "enum",
    enum: AccountCategoryType,
    nullable: true,
  })
  type: AccountCategoryType | null;

  // Relacionamento com Company
  @ManyToOne(() => Company)
  @JoinColumn({ name: "company_id" })
  company: Company;

  // Auto-relação para categoria pai
  @ManyToOne(() => AccountCategory, (category) => category.children, {
    nullable: true,
  })
  @JoinColumn({ name: "account_category_father_id" })
  father: AccountCategory | null;

  @OneToMany(() => AccountCategory, (category) => category.father)
  children: AccountCategory[];

  // Relacionamento N:N com categorias da Marvee
  @OneToMany(() => AccountCategoryMarvee, (link) => link.accountCategory)
  marveeCategories: AccountCategoryMarvee[];
}
