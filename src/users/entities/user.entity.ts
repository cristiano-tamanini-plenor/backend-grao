import {
  BaseEntity,
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { UserCompany } from '../../user_company/entities/user-company.entity';

export enum UserType {
  OWNER = 'owner',
  ADMIN = 'admin',
  DEVELOPER = 'developer',
  GUEST = 'guest',
}

@Entity('users')
export class User extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt?: Date;

  @UpdateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt?: Date;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  email: string;

  @Column({ type: 'varchar' })
  password: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  avatar: string;

  // Campo enum obrigatório
  @Column({
    type: 'enum',
    enum: UserType,
    nullable: false,
  })
  type_user: UserType;

  @Column({ type: 'boolean', default: true })
  status: boolean;

  // Relacionamento N:N com companies através da tabela user_company
  @OneToMany(() => UserCompany, (userCompany) => userCompany.user)
  userCompanies?: UserCompany[];
}
