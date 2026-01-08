import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateAccountCategoryMarveeAndRemoveOldColumn1768000000000
  implements MigrationInterface
{
  name = "CreateAccountCategoryMarveeAndRemoveOldColumn1768000000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Criar tabela account_category_marvee para relacionamento N:N
    await queryRunner.query(
      `CREATE TABLE "account_category_marvee" (
        "id" SERIAL NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        "account_category_id" integer NOT NULL,
        "marvee_category_id" integer NOT NULL,
        CONSTRAINT "PK_account_category_marvee" PRIMARY KEY ("id")
      )`
    );

    // Criar índice único para evitar duplicatas
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_account_category_marvee_unique" 
       ON "account_category_marvee" ("account_category_id", "marvee_category_id")`
    );

    // Criar índice para account_category_id para melhor performance
    await queryRunner.query(
      `CREATE INDEX "IDX_account_category_marvee_account_category_id" 
       ON "account_category_marvee" ("account_category_id")`
    );

    // Criar índice para marvee_category_id para melhor performance
    await queryRunner.query(
      `CREATE INDEX "IDX_account_category_marvee_marvee_category_id" 
       ON "account_category_marvee" ("marvee_category_id")`
    );

    // Criar foreign key para account_category_id
    await queryRunner.query(
      `ALTER TABLE "account_category_marvee" 
       ADD CONSTRAINT "FK_account_category_marvee_account_category" 
       FOREIGN KEY ("account_category_id") 
       REFERENCES "account_categories"("id") 
       ON DELETE CASCADE 
       ON UPDATE NO ACTION`
    );

    // Migrar dados existentes da coluna category_marvee_id para a nova tabela
    // (se houver dados)
    await queryRunner.query(
      `INSERT INTO "account_category_marvee" ("account_category_id", "marvee_category_id", "createdAt", "updatedAt")
       SELECT id, category_marvee_id, "createdAt", "updatedAt"
       FROM "account_categories"
       WHERE category_marvee_id IS NOT NULL`
    );

    // Remover a coluna category_marvee_id da tabela account_categories
    await queryRunner.query(
      `ALTER TABLE "account_categories" DROP COLUMN IF EXISTS "category_marvee_id"`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Adicionar a coluna category_marvee_id de volta
    await queryRunner.query(
      `ALTER TABLE "account_categories" 
       ADD COLUMN "category_marvee_id" integer`
    );

    // Migrar dados de volta (pegar apenas a primeira associação de cada categoria)
    await queryRunner.query(
      `UPDATE "account_categories" ac
       SET category_marvee_id = (
         SELECT marvee_category_id 
         FROM "account_category_marvee" acm
         WHERE acm.account_category_id = ac.id
         LIMIT 1
       )`
    );

    // Remover foreign key
    await queryRunner.query(
      `ALTER TABLE "account_category_marvee" 
       DROP CONSTRAINT IF EXISTS "FK_account_category_marvee_account_category"`
    );

    // Remover índices
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_account_category_marvee_marvee_category_id"`
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_account_category_marvee_account_category_id"`
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_account_category_marvee_unique"`
    );

    // Remover tabela
    await queryRunner.query(`DROP TABLE IF EXISTS "account_category_marvee"`);
  }
}

