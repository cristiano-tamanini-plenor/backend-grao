import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Company } from '../../companies/entities/company.entity';
import { CompanyEmailConfig } from '../../company_email_config/entities/company-email-config.entity';

export enum EmailDirection {
  INCOMING = 'INCOMING',
  OUTGOING = 'OUTGOING',
}

@Entity('emails')
export class Email {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'company_id' })
  company_id: number;

  @ManyToOne(() => Company, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @Column({ name: 'account_config_id' })
  account_config_id: number;

  @ManyToOne(() => CompanyEmailConfig, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'account_config_id' })
  accountConfig: CompanyEmailConfig;

  @Column({ name: 'remote_uid', type: 'integer', nullable: true })
  remote_uid: number | null;

  @Column({ name: 'message_id', type: 'varchar', length: 500, nullable: true })
  message_id: string | null;

  @Column({
    type: 'enum',
    enum: EmailDirection,
    nullable: false,
  })
  direction: EmailDirection;

  @Column({ type: 'varchar', length: 255, nullable: false })
  folder: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  subject: string | null;

  @Column({ type: 'varchar', length: 150, nullable: true })
  snippet: string | null;

  @Column({ name: 'body_text', type: 'text', nullable: true })
  body_text: string | null;

  @Column({ name: 'body_html', type: 'text', nullable: true })
  body_html: string | null;

  @Column({
    name: 'from_address',
    type: 'jsonb',
    nullable: false,
  })
  from_address: { name: string; address: string };

  @Column({
    name: 'to_address',
    type: 'jsonb',
    nullable: false,
  })
  to_address: Array<{ name: string; address: string }>;

  @Column({ name: 'received_at', type: 'timestamp', nullable: false })
  received_at: Date;

  @Column({
    name: 'has_attachments',
    type: 'boolean',
    default: false,
    nullable: false,
  })
  has_attachments: boolean;

  @Column({
    name: 'ai_processed',
    type: 'boolean',
    default: false,
    nullable: false,
  })
  ai_processed: boolean;

  @Column({ name: 'task_id', type: 'integer', nullable: true })
  task_id: number | null;

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;
}

