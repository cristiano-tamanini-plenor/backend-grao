import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateTableCadastros1765500000000 implements MigrationInterface {
  name = "CreateTableCadastros1765500000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Criar tipo enum para type
    await queryRunner.query(
      `CREATE TYPE "cadastros_type_enum" AS ENUM('page', 'crud')`
    );

    await queryRunner.query(
      `CREATE TABLE "cadastros" (
        "id" SERIAL NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        "name" character varying(255) NOT NULL,
        "description" text,
        "code" character varying(100) NOT NULL,
        "type" "cadastros_type_enum" NOT NULL DEFAULT 'page',
        "icon" character varying(100),
        "route" character varying(255),
        "active" boolean NOT NULL DEFAULT true,
        CONSTRAINT "PK_cadastros" PRIMARY KEY ("id")
      )`
    );

    // Criar índice único para code
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_cadastros_code" ON "cadastros" ("code")`
    );

    // Criar índice para active para melhor performance em filtros
    await queryRunner.query(
      `CREATE INDEX "IDX_cadastros_active" ON "cadastros" ("active")`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remover índices
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_cadastros_active"`
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_cadastros_code"`
    );

    // Remover tabela
    await queryRunner.query(`DROP TABLE IF EXISTS "cadastros"`);

    // Remover tipo enum
    await queryRunner.query(
      `DROP TYPE IF EXISTS "cadastros_type_enum"`
    );
  }
}

