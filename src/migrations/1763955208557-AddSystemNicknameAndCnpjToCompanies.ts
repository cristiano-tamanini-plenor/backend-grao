import { MigrationInterface, QueryRunner } from "typeorm";

export class AddSystemNicknameAndCnpjToCompanies1763955208557 implements MigrationInterface {
  name = "AddSystemNicknameAndCnpjToCompanies1763955208557";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Adicionar coluna system_nickname
    await queryRunner.query(
      `ALTER TABLE "companies" ADD "system_nickname" character varying(255)`
    );

    // Adicionar coluna cnpj
    await queryRunner.query(
      `ALTER TABLE "companies" ADD "cnpj" character varying(18)`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remover coluna cnpj
    await queryRunner.query(
      `ALTER TABLE "companies" DROP COLUMN IF EXISTS "cnpj"`
    );

    // Remover coluna system_nickname
    await queryRunner.query(
      `ALTER TABLE "companies" DROP COLUMN IF EXISTS "system_nickname"`
    );
  }
}































