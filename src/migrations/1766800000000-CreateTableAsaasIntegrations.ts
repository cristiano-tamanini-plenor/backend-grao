import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTableAsaasIntegrations1766800000000
  implements MigrationInterface
{
  name = 'CreateTableAsaasIntegrations1766800000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "asaas_integrations" (
        "id" SERIAL NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        "company_id" integer NOT NULL,
        "encrypted_token" text NOT NULL,
        CONSTRAINT "PK_asaas_integrations" PRIMARY KEY ("id")
      )`,
    );

    // Criar índice único para company_id (uma integração por empresa)
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_asaas_integrations_company_id" ON "asaas_integrations" ("company_id")`,
    );

    // Criar foreign key para companies
    await queryRunner.query(
      `ALTER TABLE "asaas_integrations" 
       ADD CONSTRAINT "FK_asaas_integrations_company_id" 
       FOREIGN KEY ("company_id") 
       REFERENCES "companies"("id") 
       ON DELETE CASCADE 
       ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "asaas_integrations" DROP CONSTRAINT IF EXISTS "FK_asaas_integrations_company_id"`,
    );
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_asaas_integrations_company_id"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "asaas_integrations"`);
  }
}

