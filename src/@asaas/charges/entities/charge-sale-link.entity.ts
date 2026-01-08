import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  Unique,
  Index,
} from 'typeorm';

@Entity('charge_sale_links')
@Unique(['charge_id'])
export class ChargeSaleLink {
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @Column({ type: 'varchar', length: 255, nullable: false })
  @Index('IDX_charge_sale_links_charge_id')
  charge_id: string;

  @Column({ type: 'varchar', length: 255, nullable: false })
  @Index('IDX_charge_sale_links_marvee_sale_id')
  marvee_sale_id: string;
}

