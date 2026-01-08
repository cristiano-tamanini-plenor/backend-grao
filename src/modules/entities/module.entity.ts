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
import { Icon } from '../../icons/entities/icon.entity';

export enum AllowedRole {
  OWNER = 'OWNER',
  MEMBER = 'MEMBER',
  MEMBER_LIMITED = 'MEMBER_LIMITED',
  GUEST = 'GUEST',
  DEVELOPER = 'DEVELOPER',
}

@Entity('modules')
export class Module {
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @Column({ type: 'varchar', length: 255, nullable: false })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'varchar', length: 100, unique: true, nullable: false })
  code: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  icon: string | null; // Mantido para compatibilidade, será removido no futuro

  @Column({ type: 'int', nullable: true })
  iconId: number | null;

  @Column({ type: 'boolean', default: true, nullable: false })
  active: boolean;

  @Column({ type: 'int', nullable: true })
  parentId: number | null;

  @Column({
    type: 'text',
    array: true,
    nullable: false,
    default: '{}',
  })
  allowedRoles: string[];

  // Self-referencing relationship for parent-child hierarchy
  @ManyToOne(() => Module, (module) => module.children, { nullable: true })
  @JoinColumn({ name: 'parentId' })
  parent: Module | null;

  @OneToMany(() => Module, (module) => module.parent)
  children: Module[];

  // Relationship with Icon
  @ManyToOne(() => Icon, { nullable: true })
  @JoinColumn({ name: 'iconId' })
  iconEntity: Icon | null;
}

