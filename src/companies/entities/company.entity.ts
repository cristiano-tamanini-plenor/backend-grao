import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  OneToMany,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { UserCompany } from "../../user_company/entities/user-company.entity";
import { Plan } from "../../plans/entities/plan.entity";
import { Customers } from "../../customers/entities/customer.entity";

@Entity("companies")
export class Company {
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  createdAt: Date;

  @UpdateDateColumn({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  updatedAt: Date;

  @Column({ type: "varchar", length: 255, nullable: false })
  name: string;

  @Column({ type: "varchar", length: 255, nullable: true })
  system_nickname: string;

  @Column({ type: "varchar", length: 18, nullable: true })
  cnpj: string;

  @Column({ type: "varchar", length: 255, nullable: true })
  legal_representative: string;

  @Column({ type: "varchar", length: 255, nullable: true })
  legal_email: string;

  @Column({ type: "varchar", length: 20, nullable: true })
  legal_phone: string;

  @Column({ type: "varchar", length: 255, nullable: true })
  client_id: string;

  @Column({ type: "varchar", length: 500, nullable: true })
  client_secret: string;

  @Column({ type: "varchar", length: 255, nullable: true })
  marvee_guid: string;

  @Column({ type: "boolean", default: true })
  is_active: boolean;

  @Column({ type: "varchar", length: 500, nullable: true })
  certificate_path: string;

  @Column({ type: "text", nullable: true })
  certificate_password: string;

  @Column({ type: "date", nullable: true })
  certificate_validity: Date;

  @Column({ type: "int", nullable: false })
  plan_id: number;

  @Column({ type: "int", nullable: true })
  customer_id: number;

  // Relacionamento N:N com users através da tabela user_company
  @OneToMany(() => UserCompany, (userCompany) => userCompany.company)
  userCompanies?: UserCompany[];

  // Relacionamento com Plan
  @ManyToOne(() => Plan)
  @JoinColumn({ name: "plan_id" })
  plan?: Plan;

  // Relacionamento com Customer
  @ManyToOne(() => Customers)
  @JoinColumn({ name: "customer_id" })
  customer?: Customers;
}
