import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { PlanModule } from './plan-module.entity';
import { PlanItem } from './plan-item.entity';

@Entity('plan_groups')
export class PlanGroup {
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @Column({ type: 'int', nullable: false })
  planModuleId: number;

  @Column({ type: 'varchar', length: 100, nullable: false })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  icon: string | null;

  @Column({ type: 'int', default: 0, nullable: false })
  orderIndex: number;

  @Column({ type: 'boolean', default: true, nullable: false })
  active: boolean;

  @ManyToOne(() => PlanModule, (planModule) => planModule.planGroups, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'planModuleId' })
  planModule: PlanModule;

  @OneToMany(() => PlanItem, (planItem) => planItem.group)
  planItems?: PlanItem[];
}

