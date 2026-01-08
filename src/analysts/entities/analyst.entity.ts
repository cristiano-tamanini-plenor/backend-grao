import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { Customers } from "../../customers/entities/customer.entity";
import { User } from "../../users/entities/user.entity";

@Entity()
export class Analyst {
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  createdAt: Date;

  @UpdateDateColumn({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  updatedAt: Date;

  @Column({ type: "boolean", default: true })
  status: boolean;

  @Column({ type: "varchar", length: 255 })
  role: string;

  @Column({ type: "varchar", length: 255 })
  sector: string;

  @Column({ type: "date" })
  start_date: Date;

  @Column({ type: "date", nullable: true })
  end_date: Date;

  @Column({ type: "varchar", length: 255, nullable: true })
  description: string;

  @Column({ type: "int", nullable: true })
  user_id: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: "user_id" })
  user: User;

  @Column({ type: "int", nullable: true })
  marvee_cost_center_id: number;

  // Relação com a tabela de clientes
  @OneToMany(() => Customers, (customer) => customer.analyst)
  customers: Customers[];
}
