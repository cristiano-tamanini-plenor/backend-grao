import { MigrationInterface, QueryRunner } from "typeorm";

export class AddCompanyIdToUserProfiles1766400000000 implements MigrationInterface {
  name = "AddCompanyIdToUserProfiles1766400000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Verificar se a coluna já existe antes de adicionar
    const table = await queryRunner.getTable("user_profiles");
    const hasCompanyId = table?.findColumnByName("company_id");

    if (!hasCompanyId) {
      // Verificar se há dados na tabela
      const result = await queryRunner.query(
        `SELECT COUNT(*) as count FROM "user_profiles"`
      );
      const hasData = parseInt(result[0]?.count || "0") > 0;

      if (hasData) {
        // Se houver dados, adicionar como nullable primeiro
        await queryRunner.query(
          `ALTER TABLE "user_profiles" ADD COLUMN "company_id" integer`
        );
        
        // ATENÇÃO: Você precisa atualizar os registros existentes manualmente
        // com um company_id válido antes de tornar a coluna NOT NULL
        // Exemplo: UPDATE "user_profiles" SET "company_id" = 1 WHERE "company_id" IS NULL;
        
        console.warn(
          "⚠️  A coluna company_id foi adicionada como nullable. " +
          "Atualize os registros existentes antes de torná-la NOT NULL."
        );
      } else {
        // Se não houver dados, adicionar como NOT NULL direto
        await queryRunner.query(
          `ALTER TABLE "user_profiles" ADD COLUMN "company_id" integer NOT NULL`
        );
      }

      // Criar foreign key
      await queryRunner.query(
        `ALTER TABLE "user_profiles" 
         ADD CONSTRAINT "FK_user_profiles_company" 
         FOREIGN KEY ("company_id") 
         REFERENCES "companies"("id") 
         ON DELETE CASCADE 
         ON UPDATE NO ACTION`
      );

      // Criar índice para melhor performance
      await queryRunner.query(
        `CREATE INDEX "IDX_user_profiles_company_id" ON "user_profiles" ("company_id")`
      );
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remover índice
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_user_profiles_company_id"`
    );

    // Remover foreign key
    await queryRunner.query(
      `ALTER TABLE "user_profiles" DROP CONSTRAINT IF EXISTS "FK_user_profiles_company"`
    );

    // Remover coluna
    await queryRunner.query(
      `ALTER TABLE "user_profiles" DROP COLUMN IF EXISTS "company_id"`
    );
  }
}

