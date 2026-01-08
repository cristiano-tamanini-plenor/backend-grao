import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Company } from '../../companies/entities/company.entity';

@Entity('company_email_config')
export class CompanyEmailConfig {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'company_id', unique: true })
  company_id: number;

  @OneToOne(() => Company, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @Column({ type: 'varchar', length: 255 })
  smtp_host: string;

  @Column({ type: 'integer' })
  smtp_port: number;

  @Column({ type: 'varchar', length: 255 })
  smtp_user: string;

  @Column({ type: 'varchar', length: 500 })
  smtp_password: string;

  @Column({ type: 'varchar', length: 255 })
  smtp_from_email: string;

  @Column({ type: 'varchar', length: 255 })
  smtp_from_name: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  imap_host: string | null;

  @Column({ type: 'integer', nullable: true })
  imap_port: number | null;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;
}

