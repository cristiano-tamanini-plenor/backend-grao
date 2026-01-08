import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateFreightImportsTables1765900000000
  implements MigrationInterface
{
  name = "CreateFreightImportsTables1765900000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Criar tipo enum para status
    await queryRunner.query(
      `CREATE TYPE "freight_imports_status_enum" AS ENUM('pending', 'imported')`
    );

    // Criar tabela freight_imports
    await queryRunner.query(
      `CREATE TABLE "freight_imports" (
        "id" SERIAL NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        "company_id" integer NOT NULL,
        "import_date" TIMESTAMP NOT NULL,
        "user_id" integer NOT NULL,
        "file_url" character varying(500) NOT NULL,
        "status" "freight_imports_status_enum" NOT NULL DEFAULT 'pending',
        CONSTRAINT "PK_freight_imports" PRIMARY KEY ("id")
      )`
    );

    // Criar foreign key para companies
    await queryRunner.query(
      `ALTER TABLE "freight_imports" 
       ADD CONSTRAINT "FK_freight_imports_company" 
       FOREIGN KEY ("company_id") 
       REFERENCES "companies"("id") 
       ON DELETE CASCADE 
       ON UPDATE NO ACTION`
    );

    // Criar índices para freight_imports
    await queryRunner.query(
      `CREATE INDEX "IDX_freight_imports_company_id" ON "freight_imports" ("company_id")`
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_freight_imports_user_id" ON "freight_imports" ("user_id")`
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_freight_imports_status" ON "freight_imports" ("status")`
    );

    // Criar tabela freight_import_items
    await queryRunner.query(
      `CREATE TABLE "freight_import_items" (
        "id" SERIAL NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        "freight_import_id" integer NOT NULL,
        "sislogica_id" character varying(255) NOT NULL,
        "status" character varying(255),
        "cte_type" character varying(255),
        "remessa_number" character varying(255),
        "customer" character varying(255),
        "cte_number" character varying(255),
        "cte_series" character varying(255),
        "cte_key" character varying(255),
        "cfop" character varying(50),
        "cte_value" decimal(10,2),
        "icms_value" decimal(10,2),
        "generation_date" date,
        "service" character varying(255),
        "cnpj_taker" character varying(18),
        "taker_name" character varying(255),
        CONSTRAINT "PK_freight_import_items" PRIMARY KEY ("id")
      )`
    );

    // Criar índice único para sislogica_id
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_freight_import_items_sislogica_id" ON "freight_import_items" ("sislogica_id")`
    );

    // Criar foreign key para freight_imports
    await queryRunner.query(
      `ALTER TABLE "freight_import_items" 
       ADD CONSTRAINT "FK_freight_import_items_freight_import" 
       FOREIGN KEY ("freight_import_id") 
       REFERENCES "freight_imports"("id") 
       ON DELETE CASCADE 
       ON UPDATE NO ACTION`
    );

    // Criar índices para freight_import_items
    await queryRunner.query(
      `CREATE INDEX "IDX_freight_import_items_freight_import_id" ON "freight_import_items" ("freight_import_id")`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remover índices de freight_import_items
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_freight_import_items_freight_import_id"`
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_freight_import_items_sislogica_id"`
    );

    // Remover foreign key de freight_import_items
    await queryRunner.query(
      `ALTER TABLE "freight_import_items" DROP CONSTRAINT IF EXISTS "FK_freight_import_items_freight_import"`
    );

    // Remover tabela freight_import_items
    await queryRunner.query(`DROP TABLE IF EXISTS "freight_import_items"`);

    // Remover índices de freight_imports
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_freight_imports_status"`
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_freight_imports_user_id"`
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_freight_imports_company_id"`
    );

    // Remover foreign key de freight_imports
    await queryRunner.query(
      `ALTER TABLE "freight_imports" DROP CONSTRAINT IF EXISTS "FK_freight_imports_company"`
    );

    // Remover tabela freight_imports
    await queryRunner.query(`DROP TABLE IF EXISTS "freight_imports"`);

    // Remover tipo enum
    await queryRunner.query(
      `DROP TYPE IF EXISTS "freight_imports_status_enum"`
    );
  }
}
