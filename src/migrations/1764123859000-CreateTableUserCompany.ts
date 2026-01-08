import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateTableUserCompany1764123859000 implements MigrationInterface {
  name = "CreateTableUserCompany1764123859000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "user_company" (
        "id" SERIAL NOT NULL,
        "user_id" integer NOT NULL,
        "company_id" integer NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_user_company" PRIMARY KEY ("id")
      )`
    );

    // Criar índice único para evitar duplicatas
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_user_company_user_company" ON "user_company" ("user_id", "company_id")`
    );

    // Criar foreign keys
    await queryRunner.query(
      `ALTER TABLE "user_company" 
       ADD CONSTRAINT "FK_user_company_user" 
       FOREIGN KEY ("user_id") 
       REFERENCES "users"("id") 
       ON DELETE CASCADE 
       ON UPDATE NO ACTION`
    );

    await queryRunner.query(
      `ALTER TABLE "user_company" 
       ADD CONSTRAINT "FK_user_company_company" 
       FOREIGN KEY ("company_id") 
       REFERENCES "companies"("id") 
       ON DELETE CASCADE 
       ON UPDATE NO ACTION`
    );

    // Criar índices para melhor performance
    await queryRunner.query(
      `CREATE INDEX "IDX_user_company_user_id" ON "user_company" ("user_id")`
    );

    await queryRunner.query(
      `CREATE INDEX "IDX_user_company_company_id" ON "user_company" ("company_id")`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remover índices
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_user_company_company_id"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_user_company_user_id"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_user_company_user_company"`);

    // Remover foreign keys
    await queryRunner.query(
      `ALTER TABLE "user_company" DROP CONSTRAINT IF EXISTS "FK_user_company_company"`
    );
    await queryRunner.query(
      `ALTER TABLE "user_company" DROP CONSTRAINT IF EXISTS "FK_user_company_user"`
    );

    // Remover tabela
    await queryRunner.query(`DROP TABLE IF EXISTS "user_company"`);
  }
}

