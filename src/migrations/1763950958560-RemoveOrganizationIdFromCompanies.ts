import { MigrationInterface, QueryRunner } from "typeorm";

export class RemoveOrganizationIdFromCompanies1763950958560 implements MigrationInterface {
  name = "RemoveOrganizationIdFromCompanies1763950958560";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Remover o índice único que inclui organization_id
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_companies_organization_client_id"`
    );

    // Remover o índice de organization_id
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_companies_organization_id"`
    );

    // Remover a coluna organization_id
    await queryRunner.query(
      `ALTER TABLE "companies" DROP COLUMN IF EXISTS "organization_id"`
    );

    // Criar índice único para client_id (agora que não há mais organization_id)
    await queryRunner.query(
      `CREATE UNIQUE INDEX IF NOT EXISTS "IDX_companies_client_id" ON "companies" ("client_id")`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remover o índice único de client_id
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_companies_client_id"`
    );

    // Adicionar a coluna organization_id de volta
    await queryRunner.query(
      `ALTER TABLE "companies" ADD "organization_id" uuid NOT NULL`
    );

    // Recriar o índice de organization_id
    await queryRunner.query(
      `CREATE INDEX "IDX_companies_organization_id" ON "companies" ("organization_id")`
    );

    // Recriar o índice único para client_id por organização
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_companies_organization_client_id" ON "companies" ("organization_id", "client_id")`
    );
  }
}

