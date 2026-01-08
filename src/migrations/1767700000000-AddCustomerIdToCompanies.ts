import { MigrationInterface, QueryRunner } from "typeorm";

export class AddCustomerIdToCompanies1767700000000 implements MigrationInterface {
  name = "AddCustomerIdToCompanies1767700000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Passo 1: Adicionar campo customer_id como nullable
    await queryRunner.query(
      `ALTER TABLE "companies" 
       ADD COLUMN IF NOT EXISTS "customer_id" integer`
    );

    // Passo 2: Criar foreign key para customers
    await queryRunner.query(
      `ALTER TABLE "companies" 
       ADD CONSTRAINT "FK_companies_customer" 
       FOREIGN KEY ("customer_id") 
       REFERENCES "customers"("id") 
       ON DELETE RESTRICT 
       ON UPDATE NO ACTION`
    );

    // Passo 3: Criar índice para melhor performance
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_companies_customer_id" ON "companies" ("customer_id")`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remover índice
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_companies_customer_id"`);

    // Remover foreign key
    await queryRunner.query(
      `ALTER TABLE "companies" DROP CONSTRAINT IF EXISTS "FK_companies_customer"`
    );

    // Remover coluna
    await queryRunner.query(
      `ALTER TABLE "companies" DROP COLUMN IF EXISTS "customer_id"`
    );
  }
}
