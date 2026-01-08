import { MigrationInterface, QueryRunner } from "typeorm";

export class AddIconIdToRegisters1766300000000 implements MigrationInterface {
  name = "AddIconIdToRegisters1766300000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Adicionar coluna iconId
    await queryRunner.query(
      `ALTER TABLE "cadastros" 
       ADD COLUMN "iconId" integer`
    );

    // Criar foreign key para iconId
    await queryRunner.query(
      `ALTER TABLE "cadastros" 
       ADD CONSTRAINT "FK_cadastros_icon" 
       FOREIGN KEY ("iconId") 
       REFERENCES "icons"("id") 
       ON DELETE SET NULL 
       ON UPDATE NO ACTION`
    );

    // Criar índice para iconId para melhor performance em consultas
    await queryRunner.query(
      `CREATE INDEX "IDX_cadastros_iconId" ON "cadastros" ("iconId")`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remover índice
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_cadastros_iconId"`
    );

    // Remover foreign key
    await queryRunner.query(
      `ALTER TABLE "cadastros" DROP CONSTRAINT IF EXISTS "FK_cadastros_icon"`
    );

    // Remover coluna
    await queryRunner.query(
      `ALTER TABLE "cadastros" DROP COLUMN IF EXISTS "iconId"`
    );
  }
}

