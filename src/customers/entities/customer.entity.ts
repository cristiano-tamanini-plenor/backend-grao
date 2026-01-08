import { IsDate } from "class-validator";
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { Analyst } from "../../analysts/entities/analyst.entity";

@Entity()
export class Customers {
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  createdAt: Date;

  @UpdateDateColumn({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  updatedAt: Date;

  @Column({
    type: "varchar",
    length: 255,
  })
  name: string;

  @Column({ type: "varchar", length: 255 })
  fantasy_name: string;

  @Column()
  guid_marvee: string;

  @Column({ type: "int", nullable: true })
  marvee_id: number;

  @Column({ type: "boolean", default: true })
  status: boolean;

  @Column({ type: "date" })
  @IsDate()
  date_initial: Date;

  @Column({ type: "date", nullable: true })
  @IsDate()
  date_final: Date;

  @Column({ type: "varchar", length: 500, nullable: true })
  avatar: string;

  @Column({ type: "int", nullable: true })
  analyst_id: number;

  @ManyToOne(() => Analyst)
  @JoinColumn({ name: "analyst_id" })
  analyst: Analyst;

  @Column({ type: "decimal", precision: 10, scale: 2, nullable: true })
  fee: number;
}
