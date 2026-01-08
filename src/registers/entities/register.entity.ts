import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Icon } from '../../icons/entities/icon.entity';

export enum RegisterType {
  PAGE = 'page',
  CRUD = 'crud',
}

@Entity('cadastros')
export class Register {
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

  @Column({
    type: 'enum',
    enum: RegisterType,
    nullable: false,
    default: RegisterType.PAGE,
  })
  type: RegisterType;

  @Column({ type: 'varchar', length: 100, nullable: true })
  icon: string | null; // Mantido para compatibilidade, será removido no futuro

  @Column({ type: 'int', nullable: true })
  iconId: number | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  route: string | null;

  @Column({ type: 'boolean', default: true, nullable: false })
  active: boolean;

  // Relationship with Icon
  @ManyToOne(() => Icon, { nullable: true })
  @JoinColumn({ name: 'iconId' })
  iconEntity: Icon | null;
}

