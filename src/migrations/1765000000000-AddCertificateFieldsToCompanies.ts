import { MigrationInterface, QueryRunner } from "typeorm";

export class AddCertificateFieldsToCompanies1765000000000
  implements MigrationInterface
{
  name = "AddCertificateFieldsToCompanies1765000000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Adicionar campo certificate_path
    await queryRunner.query(
      `ALTER TABLE "companies" 
       ADD COLUMN IF NOT EXISTS "certificate_path" character varying(500)`
    );

    // Adicionar campo certificate_password (text para suportar senhas criptografadas longas)
    await queryRunner.query(
      `ALTER TABLE "companies" 
       ADD COLUMN IF NOT EXISTS "certificate_password" text`
    );

    // Adicionar campo certificate_validity (data de vencimento)
    await queryRunner.query(
      `ALTER TABLE "companies" 
       ADD COLUMN IF NOT EXISTS "certificate_validity" date`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remover campos na ordem inversa
    await queryRunner.query(
      `ALTER TABLE "companies" DROP COLUMN IF EXISTS "certificate_validity"`
    );

    await queryRunner.query(
      `ALTER TABLE "companies" DROP COLUMN IF EXISTS "certificate_password"`
    );

    await queryRunner.query(
      `ALTER TABLE "companies" DROP COLUMN IF EXISTS "certificate_path"`
    );
  }
}

