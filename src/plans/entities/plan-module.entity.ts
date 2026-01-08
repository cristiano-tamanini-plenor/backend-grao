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
import { Plan } from './plan.entity';
import { PlanGroup } from './plan-group.entity';
import { PlanItem } from './plan-item.entity';

@Entity('plan_modules')
export class PlanModule {
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @Column({ type: 'int', nullable: false })
  planId: number;

  @Column({ type: 'int', nullable: false })
  moduleId: number;

  @Column({ type: 'int', default: 0, nullable: false })
  orderIndex: number;

  @Column({ type: 'boolean', default: true, nullable: false })
  active: boolean;

  @ManyToOne(() => Plan, (plan) => plan.planModules, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'planId' })
  plan: Plan;

  @OneToMany(() => PlanGroup, (planGroup) => planGroup.planModule)
  planGroups?: PlanGroup[];

  @OneToMany(() => PlanItem, (planItem) => planItem.planModule)
  planItems?: PlanItem[];
}

