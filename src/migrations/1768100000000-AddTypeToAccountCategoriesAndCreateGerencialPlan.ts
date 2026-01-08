import { MigrationInterface, QueryRunner } from "typeorm";

export class AddTypeToAccountCategoriesAndCreateGerencialPlan1768100000000
  implements MigrationInterface
{
  name = "AddTypeToAccountCategoriesAndCreateGerencialPlan1768100000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Criar tipo enum para type em account_categories
    await queryRunner.query(
      `CREATE TYPE "account_categories_type_enum" AS ENUM('credit', 'debit')`
    );

    // Adicionar coluna type em account_categories
    await queryRunner.query(
      `ALTER TABLE "account_categories" 
       ADD COLUMN "type" "account_categories_type_enum"`
    );

    // Criar tipo enum para type em gerencial_plans
    await queryRunner.query(
      `CREATE TYPE "gerencial_plans_type_enum" AS ENUM('category', 'result')`
    );

    // Criar tabela gerencial_plans
    await queryRunner.query(
      `CREATE TABLE "gerencial_plans" (
        "id" SERIAL NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        "company_id" integer NOT NULL,
        "sequence" integer NOT NULL,
        "type" "gerencial_plans_type_enum" NOT NULL,
        "account_category_id" integer,
        "description" character varying(255),
        CONSTRAINT "PK_gerencial_plans" PRIMARY KEY ("id")
      )`
    );

    // Criar índice único para company_id + sequence
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_gerencial_plans_company_sequence" 
       ON "gerencial_plans" ("company_id", "sequence")`
    );

    // Criar índice para company_id
    await queryRunner.query(
      `CREATE INDEX "IDX_gerencial_plans_company_id" 
       ON "gerencial_plans" ("company_id")`
    );

    // Criar índice para account_category_id
    await queryRunner.query(
      `CREATE INDEX "IDX_gerencial_plans_account_category_id" 
       ON "gerencial_plans" ("account_category_id")`
    );

    // Criar foreign key para company_id
    await queryRunner.query(
      `ALTER TABLE "gerencial_plans" 
       ADD CONSTRAINT "FK_gerencial_plans_company" 
       FOREIGN KEY ("company_id") 
       REFERENCES "companies"("id") 
       ON DELETE CASCADE 
       ON UPDATE NO ACTION`
    );

    // Criar foreign key para account_category_id
    await queryRunner.query(
      `ALTER TABLE "gerencial_plans" 
       ADD CONSTRAINT "FK_gerencial_plans_account_category" 
       FOREIGN KEY ("account_category_id") 
       REFERENCES "account_categories"("id") 
       ON DELETE SET NULL 
       ON UPDATE NO ACTION`
    );

    // Criar tabela gerencial_plan_results
    await queryRunner.query(
      `CREATE TABLE "gerencial_plan_results" (
        "id" SERIAL NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        "gerencial_plan_id" integer NOT NULL,
        "account_category_id" integer NOT NULL,
        CONSTRAINT "PK_gerencial_plan_results" PRIMARY KEY ("id")
      )`
    );

    // Criar índice único para evitar duplicatas
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_gerencial_plan_results_unique" 
       ON "gerencial_plan_results" ("gerencial_plan_id", "account_category_id")`
    );

    // Criar índice para gerencial_plan_id
    await queryRunner.query(
      `CREATE INDEX "IDX_gerencial_plan_results_gerencial_plan_id" 
       ON "gerencial_plan_results" ("gerencial_plan_id")`
    );

    // Criar índice para account_category_id
    await queryRunner.query(
      `CREATE INDEX "IDX_gerencial_plan_results_account_category_id" 
       ON "gerencial_plan_results" ("account_category_id")`
    );

    // Criar foreign key para gerencial_plan_id
    await queryRunner.query(
      `ALTER TABLE "gerencial_plan_results" 
       ADD CONSTRAINT "FK_gerencial_plan_results_gerencial_plan" 
       FOREIGN KEY ("gerencial_plan_id") 
       REFERENCES "gerencial_plans"("id") 
       ON DELETE CASCADE 
       ON UPDATE NO ACTION`
    );

    // Criar foreign key para account_category_id
    await queryRunner.query(
      `ALTER TABLE "gerencial_plan_results" 
       ADD CONSTRAINT "FK_gerencial_plan_results_account_category" 
       FOREIGN KEY ("account_category_id") 
       REFERENCES "account_categories"("id") 
       ON DELETE CASCADE 
       ON UPDATE NO ACTION`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remover foreign keys de gerencial_plan_results
    await queryRunner.query(
      `ALTER TABLE "gerencial_plan_results" 
       DROP CONSTRAINT IF EXISTS "FK_gerencial_plan_results_account_category"`
    );
    await queryRunner.query(
      `ALTER TABLE "gerencial_plan_results" 
       DROP CONSTRAINT IF EXISTS "FK_gerencial_plan_results_gerencial_plan"`
    );

    // Remover índices de gerencial_plan_results
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_gerencial_plan_results_account_category_id"`
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_gerencial_plan_results_gerencial_plan_id"`
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_gerencial_plan_results_unique"`
    );

    // Remover tabela gerencial_plan_results
    await queryRunner.query(`DROP TABLE IF EXISTS "gerencial_plan_results"`);

    // Remover foreign keys de gerencial_plans
    await queryRunner.query(
      `ALTER TABLE "gerencial_plans" 
       DROP CONSTRAINT IF EXISTS "FK_gerencial_plans_account_category"`
    );
    await queryRunner.query(
      `ALTER TABLE "gerencial_plans" 
       DROP CONSTRAINT IF EXISTS "FK_gerencial_plans_company"`
    );

    // Remover índices de gerencial_plans
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_gerencial_plans_account_category_id"`
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_gerencial_plans_company_id"`
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_gerencial_plans_company_sequence"`
    );

    // Remover tabela gerencial_plans
    await queryRunner.query(`DROP TABLE IF EXISTS "gerencial_plans"`);

    // Remover tipo enum de gerencial_plans
    await queryRunner.query(
      `DROP TYPE IF EXISTS "gerencial_plans_type_enum"`
    );

    // Remover coluna type de account_categories
    await queryRunner.query(
      `ALTER TABLE "account_categories" DROP COLUMN IF EXISTS "type"`
    );

    // Remover tipo enum de account_categories
    await queryRunner.query(
      `DROP TYPE IF EXISTS "account_categories_type_enum"`
    );
  }
}

