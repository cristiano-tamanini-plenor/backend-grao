import { MigrationInterface, QueryRunner } from "typeorm";

export class AddImapHostAndPortToCompanyEmailConfig1768200000000 implements MigrationInterface {
  name = "AddImapHostAndPortToCompanyEmailConfig1768200000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Adicionar coluna imap_host
    await queryRunner.query(
      `ALTER TABLE "company_email_config" ADD "imap_host" character varying(255)`
    );

    // Adicionar coluna imap_port
    await queryRunner.query(
      `ALTER TABLE "company_email_config" ADD "imap_port" integer`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remover coluna imap_port
    await queryRunner.query(
      `ALTER TABLE "company_email_config" DROP COLUMN IF EXISTS "imap_port"`
    );

    // Remover coluna imap_host
    await queryRunner.query(
      `ALTER TABLE "company_email_config" DROP COLUMN IF EXISTS "imap_host"`
    );
  }
}

