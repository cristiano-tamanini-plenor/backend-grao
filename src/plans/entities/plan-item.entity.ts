import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { PlanModule } from './plan-module.entity';
import { PlanGroup } from './plan-group.entity';
import { Register } from '../../registers/entities/register.entity';

@Entity('plan_items')
export class PlanItem {
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @Column({ type: 'int', nullable: false })
  planModuleId: number;

  @Column({ type: 'int', nullable: true })
  groupId: number | null;

  @Column({ type: 'int', nullable: false })
  cadastroId: number;

  @Column({ type: 'int', default: 0, nullable: false })
  orderIndex: number;

  @Column({ type: 'boolean', default: true, nullable: false })
  active: boolean;

  @ManyToOne(() => PlanModule, (planModule) => planModule.planItems, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'planModuleId' })
  planModule: PlanModule;

  @ManyToOne(() => PlanGroup, (planGroup) => planGroup.planItems, {
    onDelete: 'CASCADE',
    nullable: true,
  })
  @JoinColumn({ name: 'groupId' })
  group: PlanGroup | null;

  @ManyToOne(() => Register)
  @JoinColumn({ name: 'cadastroId' })
  cadastro: Register;
}

