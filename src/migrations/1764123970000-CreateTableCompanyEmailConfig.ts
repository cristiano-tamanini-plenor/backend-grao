import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateTableCompanyEmailConfig1764123970000 implements MigrationInterface {
  name = "CreateTableCompanyEmailConfig1764123970000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "company_email_config" (
        "id" SERIAL NOT NULL,
        "company_id" integer NOT NULL,
        "smtp_host" character varying(255) NOT NULL,
        "smtp_port" integer NOT NULL,
        "smtp_user" character varying(255) NOT NULL,
        "smtp_password" character varying(500) NOT NULL,
        "smtp_from_email" character varying(255) NOT NULL,
        "smtp_from_name" character varying(255) NOT NULL,
        "is_active" boolean NOT NULL DEFAULT true,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_company_email_config" PRIMARY KEY ("id")
      )`
    );

    // Criar índice único para company_id (1:1 relationship)
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_company_email_config_company_id" ON "company_email_config" ("company_id")`
    );

    // Criar foreign key
    await queryRunner.query(
      `ALTER TABLE "company_email_config" 
       ADD CONSTRAINT "FK_company_email_config_company" 
       FOREIGN KEY ("company_id") 
       REFERENCES "companies"("id") 
       ON DELETE CASCADE 
       ON UPDATE NO ACTION`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remover foreign key
    await queryRunner.query(
      `ALTER TABLE "company_email_config" DROP CONSTRAINT IF EXISTS "FK_company_email_config_company"`
    );

    // Remover índice
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_company_email_config_company_id"`);

    // Remover tabela
    await queryRunner.query(`DROP TABLE IF EXISTS "company_email_config"`);
  }
}

