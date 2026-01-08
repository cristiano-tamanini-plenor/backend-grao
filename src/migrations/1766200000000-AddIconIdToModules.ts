import { MigrationInterface, QueryRunner } from "typeorm";

export class AddIconIdToModules1766200000000 implements MigrationInterface {
  name = "AddIconIdToModules1766200000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Adicionar coluna iconId
    await queryRunner.query(
      `ALTER TABLE "modules" 
       ADD COLUMN "iconId" integer`
    );

    // Criar foreign key para iconId
    await queryRunner.query(
      `ALTER TABLE "modules" 
       ADD CONSTRAINT "FK_modules_icon" 
       FOREIGN KEY ("iconId") 
       REFERENCES "icons"("id") 
       ON DELETE SET NULL 
       ON UPDATE NO ACTION`
    );

    // Criar índice para iconId para melhor performance em consultas
    await queryRunner.query(
      `CREATE INDEX "IDX_modules_iconId" ON "modules" ("iconId")`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remover índice
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_modules_iconId"`
    );

    // Remover foreign key
    await queryRunner.query(
      `ALTER TABLE "modules" DROP CONSTRAINT IF EXISTS "FK_modules_icon"`
    );

    // Remover coluna
    await queryRunner.query(
      `ALTER TABLE "modules" DROP COLUMN IF EXISTS "iconId"`
    );
  }
}

