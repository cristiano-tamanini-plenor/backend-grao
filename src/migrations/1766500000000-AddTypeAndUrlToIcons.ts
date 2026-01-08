import { MigrationInterface, QueryRunner } from "typeorm";

export class AddTypeAndUrlToIcons1766500000000 implements MigrationInterface {
  name = "AddTypeAndUrlToIcons1766500000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Criar tipo enum para type
    await queryRunner.query(
      `CREATE TYPE "icons_type_enum" AS ENUM('lib', 'png')`
    );

    // Adicionar coluna type com valor padrão 'lib'
    await queryRunner.query(
      `ALTER TABLE "icons" ADD "type" "icons_type_enum" NOT NULL DEFAULT 'lib'`
    );

    // Adicionar coluna url
    await queryRunner.query(
      `ALTER TABLE "icons" ADD "url" character varying(500)`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remover coluna url
    await queryRunner.query(`ALTER TABLE "icons" DROP COLUMN "url"`);

    // Remover coluna type
    await queryRunner.query(`ALTER TABLE "icons" DROP COLUMN "type"`);

    // Remover tipo enum
    await queryRunner.query(`DROP TYPE IF EXISTS "icons_type_enum"`);
  }
}

