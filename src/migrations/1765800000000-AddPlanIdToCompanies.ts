import { MigrationInterface, QueryRunner } from "typeorm";

export class AddPlanIdToCompanies1765800000000
  implements MigrationInterface
{
  name = "AddPlanIdToCompanies1765800000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Passo 1: Adicionar campo plan_id como nullable primeiro
    await queryRunner.query(
      `ALTER TABLE "companies" 
       ADD COLUMN IF NOT EXISTS "plan_id" integer`
    );

    // Passo 2: Verificar se existe pelo menos um plano
    const planResult = await queryRunner.query(
      `SELECT id FROM "plans" ORDER BY id LIMIT 1`
    );

    let defaultPlanId: number;

    // Passo 3: Se houver empresas sem plan_id, atualizar com o primeiro plano disponível
    // Se não houver planos, criar um plano padrão
    if (planResult && planResult.length > 0) {
      defaultPlanId = planResult[0].id;
    } else {
      // Criar um plano padrão se não existir nenhum
      const defaultPlanResult = await queryRunner.query(
        `INSERT INTO "plans" ("name", "description", "active", "createdAt", "updatedAt")
         VALUES ('Plano Padrão', 'Plano padrão para empresas existentes', true, NOW(), NOW())
         RETURNING id`
      );
      defaultPlanId = defaultPlanResult[0].id;
    }

    // Atualizar todas as empresas sem plan_id com o plano padrão
    await queryRunner.query(
      `UPDATE "companies" SET "plan_id" = ${defaultPlanId} WHERE "plan_id" IS NULL`
    );

    // Passo 4: Tornar a coluna NOT NULL agora que todos os registros têm valor
    await queryRunner.query(
      `ALTER TABLE "companies" 
       ALTER COLUMN "plan_id" SET NOT NULL`
    );

    // Passo 5: Criar foreign key para plans
    await queryRunner.query(
      `ALTER TABLE "companies" 
       ADD CONSTRAINT "FK_companies_plan" 
       FOREIGN KEY ("plan_id") 
       REFERENCES "plans"("id") 
       ON DELETE RESTRICT 
       ON UPDATE NO ACTION`
    );

    // Passo 6: Criar índice para melhor performance
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "IDX_companies_plan_id" ON "companies" ("plan_id")`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remover índice
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_companies_plan_id"`
    );

    // Remover foreign key
    await queryRunner.query(
      `ALTER TABLE "companies" DROP CONSTRAINT IF EXISTS "FK_companies_plan"`
    );

    // Remover coluna
    await queryRunner.query(
      `ALTER TABLE "companies" DROP COLUMN IF EXISTS "plan_id"`
    );
  }
}

