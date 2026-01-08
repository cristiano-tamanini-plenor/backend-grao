import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";

export enum IconVariant {
  Linear = "Linear",
  Outline = "Outline",
  TwoTone = "TwoTone",
  Bulk = "Bulk",
  Broken = "Broken",
  Bold = "Bold",
}

export enum IconType {
  Lib = "lib",
  Png = "png",
}

@Entity("icons")
export class Icon {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "varchar", length: 255, nullable: false })
  name: string;

  @Column({
    type: "enum",
    enum: IconVariant,
    default: IconVariant.Linear,
    nullable: false,
  })
  variant: IconVariant;

  @Column({ type: "varchar", length: 255, nullable: true })
  category: string | null;

  @Column({ type: "text", nullable: true })
  description: string | null;

  @Column({ type: "boolean", default: true, nullable: false })
  active: boolean;

  @Column({
    type: "enum",
    enum: IconType,
    default: IconType.Lib,
    nullable: false,
  })
  type: IconType;

  @Column({ type: "varchar", length: 500, nullable: true })
  url: string | null;

  @Column({ type: "varchar", length: 500, nullable: true })
  url_dark: string | null;

  @CreateDateColumn({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  createdAt: Date;

  @UpdateDateColumn({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  updatedAt: Date;
}
