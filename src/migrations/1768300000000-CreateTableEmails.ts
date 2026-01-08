import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateTableEmails1768300000000 implements MigrationInterface {
  name = "CreateTableEmails1768300000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Criar enum para direction
    await queryRunner.query(
      `CREATE TYPE "email_direction_enum" AS ENUM('INCOMING', 'OUTGOING')`
    );

    // Criar tabela emails
    await queryRunner.query(
      `CREATE TABLE "emails" (
        "id" SERIAL NOT NULL,
        "company_id" integer NOT NULL,
        "account_config_id" integer NOT NULL,
        "remote_uid" integer,
        "message_id" character varying(500),
        "direction" "email_direction_enum" NOT NULL,
        "folder" character varying(255) NOT NULL,
        "subject" character varying(500),
        "snippet" character varying(150),
        "body_text" text,
        "body_html" text,
        "from_address" jsonb NOT NULL,
        "to_address" jsonb NOT NULL,
        "received_at" TIMESTAMP NOT NULL,
        "has_attachments" boolean NOT NULL DEFAULT false,
        "ai_processed" boolean NOT NULL DEFAULT false,
        "task_id" integer,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_emails" PRIMARY KEY ("id")
      )`
    );

    // Criar foreign key para companies
    await queryRunner.query(
      `ALTER TABLE "emails" 
       ADD CONSTRAINT "FK_emails_company" 
       FOREIGN KEY ("company_id") 
       REFERENCES "companies"("id") 
       ON DELETE CASCADE 
       ON UPDATE NO ACTION`
    );

    // Criar foreign key para company_email_config
    await queryRunner.query(
      `ALTER TABLE "emails" 
       ADD CONSTRAINT "FK_emails_account_config" 
       FOREIGN KEY ("account_config_id") 
       REFERENCES "company_email_config"("id") 
       ON DELETE CASCADE 
       ON UPDATE NO ACTION`
    );

    // Criar índices para melhor performance
    await queryRunner.query(
      `CREATE INDEX "IDX_emails_company_id" ON "emails" ("company_id")`
    );

    await queryRunner.query(
      `CREATE INDEX "IDX_emails_account_config_id" ON "emails" ("account_config_id")`
    );

    await queryRunner.query(
      `CREATE INDEX "IDX_emails_remote_uid" ON "emails" ("remote_uid")`
    );

    await queryRunner.query(
      `CREATE INDEX "IDX_emails_message_id" ON "emails" ("message_id")`
    );

    await queryRunner.query(
      `CREATE INDEX "IDX_emails_direction" ON "emails" ("direction")`
    );

    await queryRunner.query(
      `CREATE INDEX "IDX_emails_folder" ON "emails" ("folder")`
    );

    await queryRunner.query(
      `CREATE INDEX "IDX_emails_received_at" ON "emails" ("received_at")`
    );

    // Índice único composto para evitar duplicatas por remote_uid
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_emails_unique_remote" 
       ON "emails" ("account_config_id", "remote_uid") 
       WHERE "remote_uid" IS NOT NULL`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remover índices
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_emails_unique_remote"`
    );

    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_emails_received_at"`
    );

    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_emails_folder"`
    );

    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_emails_direction"`
    );

    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_emails_message_id"`
    );

    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_emails_remote_uid"`
    );

    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_emails_account_config_id"`
    );

    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_emails_company_id"`
    );

    // Remover foreign keys
    await queryRunner.query(
      `ALTER TABLE "emails" DROP CONSTRAINT IF EXISTS "FK_emails_account_config"`
    );

    await queryRunner.query(
      `ALTER TABLE "emails" DROP CONSTRAINT IF EXISTS "FK_emails_company"`
    );

    // Remover tabela
    await queryRunner.query(`DROP TABLE IF EXISTS "emails"`);

    // Remover enum
    await queryRunner.query(`DROP TYPE IF EXISTS "email_direction_enum"`);
  }
}

