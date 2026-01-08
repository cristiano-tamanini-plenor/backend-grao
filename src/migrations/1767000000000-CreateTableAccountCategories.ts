import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateTableAccountCategories1767000000000
  implements MigrationInterface
{
  name = "CreateTableAccountCategories1767000000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Criar tipo enum para level
    await queryRunner.query(
      `CREATE TYPE "account_categories_level_enum" AS ENUM('primary', 'secondary', 'tertiary')`
    );

    await queryRunner.query(
      `CREATE TABLE "account_categories" (
        "id" SERIAL NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        "company_id" integer NOT NULL,
        "account_category_father_id" integer,
        "structure" character varying(255),
        "description" text,
        "status" boolean NOT NULL DEFAULT true,
        "level" "account_categories_level_enum" NOT NULL,
        "category_marvee_id" integer,
        CONSTRAINT "PK_account_categories" PRIMARY KEY ("id")
      )`
    );

    // Criar índice para company_id para melhor performance em filtros
    await queryRunner.query(
      `CREATE INDEX "IDX_account_categories_company_id" ON "account_categories" ("company_id")`
    );

    // Criar índice para account_category_father_id para melhor performance em consultas hierárquicas
    await queryRunner.query(
      `CREATE INDEX "IDX_account_categories_father_id" ON "account_categories" ("account_category_father_id")`
    );

    // Criar índice para status para melhor performance em filtros
    await queryRunner.query(
      `CREATE INDEX "IDX_account_categories_status" ON "account_categories" ("status")`
    );

    // Criar foreign key para company_id
    await queryRunner.query(
      `ALTER TABLE "account_categories" 
       ADD CONSTRAINT "FK_account_categories_company" 
       FOREIGN KEY ("company_id") 
       REFERENCES "companies"("id") 
       ON DELETE CASCADE 
       ON UPDATE NO ACTION`
    );

    // Criar foreign key para account_category_father_id (self-referencing)
    await queryRunner.query(
      `ALTER TABLE "account_categories" 
       ADD CONSTRAINT "FK_account_categories_father" 
       FOREIGN KEY ("account_category_father_id") 
       REFERENCES "account_categories"("id") 
       ON DELETE SET NULL 
       ON UPDATE NO ACTION`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remover foreign keys
    await queryRunner.query(
      `ALTER TABLE "account_categories" DROP CONSTRAINT IF EXISTS "FK_account_categories_father"`
    );
    await queryRunner.query(
      `ALTER TABLE "account_categories" DROP CONSTRAINT IF EXISTS "FK_account_categories_company"`
    );

    // Remover índices
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_account_categories_status"`
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_account_categories_father_id"`
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_account_categories_company_id"`
    );

    // Remover tabela
    await queryRunner.query(`DROP TABLE IF EXISTS "account_categories"`);

    // Remover tipo enum
    await queryRunner.query(
      `DROP TYPE IF EXISTS "account_categories_level_enum"`
    );
  }
}

