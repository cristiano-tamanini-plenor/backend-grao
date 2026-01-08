import { MigrationInterface, QueryRunner } from "typeorm";

export class AddImportStatusAndMarveeIdToFreightImportItems1766000000000
  implements MigrationInterface
{
  name = "AddImportStatusAndMarveeIdToFreightImportItems1766000000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Criar tipo enum para import_status
    await queryRunner.query(
      `CREATE TYPE "freight_import_items_import_status_enum" AS ENUM('pending', 'imported')`
    );

    // Renomear coluna status para cte_status (status do CT-e do CSV)
    await queryRunner.query(
      `ALTER TABLE "freight_import_items" 
       RENAME COLUMN "status" TO "cte_status"`
    );

    // Adicionar coluna import_status com enum e default 'pending'
    await queryRunner.query(
      `ALTER TABLE "freight_import_items" 
       ADD COLUMN "import_status" "freight_import_items_import_status_enum" NOT NULL DEFAULT 'pending'`
    );

    // Adicionar coluna marvee_id
    await queryRunner.query(
      `ALTER TABLE "freight_import_items" 
       ADD COLUMN "marvee_id" character varying(255)`
    );

    // Criar índice para import_status para melhor performance em consultas
    await queryRunner.query(
      `CREATE INDEX "IDX_freight_import_items_import_status" ON "freight_import_items" ("import_status")`
    );

    // Criar índice para marvee_id para melhor performance em consultas
    await queryRunner.query(
      `CREATE INDEX "IDX_freight_import_items_marvee_id" ON "freight_import_items" ("marvee_id")`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remover índices
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_freight_import_items_marvee_id"`
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_freight_import_items_import_status"`
    );

    // Remover coluna marvee_id
    await queryRunner.query(
      `ALTER TABLE "freight_import_items" DROP COLUMN IF EXISTS "marvee_id"`
    );

    // Remover coluna import_status
    await queryRunner.query(
      `ALTER TABLE "freight_import_items" DROP COLUMN IF EXISTS "import_status"`
    );

    // Renomear coluna cte_status de volta para status
    await queryRunner.query(
      `ALTER TABLE "freight_import_items" 
       RENAME COLUMN "cte_status" TO "status"`
    );

    // Remover tipo enum
    await queryRunner.query(
      `DROP TYPE IF EXISTS "freight_import_items_import_status_enum"`
    );
  }
}
