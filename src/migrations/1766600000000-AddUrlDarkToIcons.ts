import { MigrationInterface, QueryRunner } from "typeorm";

export class AddUrlDarkToIcons1766600000000 implements MigrationInterface {
  name = "AddUrlDarkToIcons1766600000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Adicionar coluna url_dark
    await queryRunner.query(
      `ALTER TABLE "icons" ADD "url_dark" character varying(500)`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remover coluna url_dark
    await queryRunner.query(`ALTER TABLE "icons" DROP COLUMN "url_dark"`);
  }
}

