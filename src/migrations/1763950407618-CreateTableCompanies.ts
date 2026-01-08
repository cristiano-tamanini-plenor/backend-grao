import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateTableCompanies1763950407618 implements MigrationInterface {
  name = "CreateTableCompanies1763950407618";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "companies" (
        "id" SERIAL NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        "organization_id" uuid NOT NULL,
        "name" character varying(255) NOT NULL,
        "legal_representative" character varying(255) NOT NULL,
        "legal_email" character varying(255) NOT NULL,
        "legal_phone" character varying(20),
        "client_id" character varying(255) NOT NULL,
        "client_secret" character varying(500) NOT NULL,
        "avatar_url" character varying(500),
        "is_active" boolean NOT NULL DEFAULT true,
        CONSTRAINT "PK_companies" PRIMARY KEY ("id")
      )`
    );

    // Criar índice para organization_id para melhor performance
    await queryRunner.query(
      `CREATE INDEX "IDX_companies_organization_id" ON "companies" ("organization_id")`
    );

    // Criar índice único para client_id por organização
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_companies_organization_client_id" ON "companies" ("organization_id", "client_id")`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "IDX_companies_organization_client_id"`);
    await queryRunner.query(`DROP INDEX "IDX_companies_organization_id"`);
    await queryRunner.query(`DROP TABLE "companies"`);
  }
}

