import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";
import { AccountCategory } from "../../account_categories/entities/account-category.entity";

@Entity("account_category_marvee")
export class AccountCategoryMarvee {
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  createdAt: Date;

  @UpdateDateColumn({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  updatedAt: Date;

  @Column({ type: "int", nullable: false })
  account_category_id: number;

  @Column({ type: "int", nullable: false })
  marvee_category_id: number;

  // Relacionamento com AccountCategory
  @ManyToOne(() => AccountCategory, (category) => category.marveeCategories, {
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "account_category_id" })
  accountCategory: AccountCategory;
}
