import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateTableIcons1766100000000 implements MigrationInterface {
  name = "CreateTableIcons1766100000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Criar tipo enum para variant
    await queryRunner.query(
      `CREATE TYPE "icons_variant_enum" AS ENUM('Linear', 'Outline', 'TwoTone', 'Bulk', 'Broken', 'Bold')`
    );

    // Criar tabela icons
    await queryRunner.query(
      `CREATE TABLE "icons" (
        "id" SERIAL NOT NULL,
        "name" character varying(255) NOT NULL,
        "variant" "icons_variant_enum" NOT NULL DEFAULT 'Linear',
        "category" character varying(255),
        "description" text,
        "active" boolean NOT NULL DEFAULT true,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_icons" PRIMARY KEY ("id")
      )`
    );

    // Criar índices
    await queryRunner.query(
      `CREATE INDEX "IDX_icons_name" ON "icons" ("name")`
    );

    await queryRunner.query(
      `CREATE INDEX "IDX_icons_category" ON "icons" ("category")`
    );

    await queryRunner.query(
      `CREATE INDEX "IDX_icons_active" ON "icons" ("active")`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remover índices
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_icons_active"`
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_icons_category"`
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_icons_name"`
    );

    // Remover tabela
    await queryRunner.query(`DROP TABLE IF EXISTS "icons"`);

    // Remover tipo enum
    await queryRunner.query(
      `DROP TYPE IF EXISTS "icons_variant_enum"`
    );
  }
}

