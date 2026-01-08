import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateTablePlans1765600000000 implements MigrationInterface {
  name = "CreateTablePlans1765600000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Criar tabela plans
    await queryRunner.query(
      `CREATE TABLE "plans" (
        "id" SERIAL NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        "name" character varying(100) NOT NULL,
        "description" text,
        "active" boolean NOT NULL DEFAULT true,
        CONSTRAINT "PK_plans" PRIMARY KEY ("id")
      )`
    );

    // Criar tabela plan_modules
    await queryRunner.query(
      `CREATE TABLE "plan_modules" (
        "id" SERIAL NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        "planId" integer NOT NULL,
        "moduleId" integer NOT NULL,
        "orderIndex" integer NOT NULL DEFAULT 0,
        "active" boolean NOT NULL DEFAULT true,
        CONSTRAINT "PK_plan_modules" PRIMARY KEY ("id")
      )`
    );

    // Criar tabela plan_groups
    await queryRunner.query(
      `CREATE TABLE "plan_groups" (
        "id" SERIAL NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        "planModuleId" integer NOT NULL,
        "name" character varying(100) NOT NULL,
        "description" text,
        "icon" character varying(100),
        "orderIndex" integer NOT NULL DEFAULT 0,
        "active" boolean NOT NULL DEFAULT true,
        CONSTRAINT "PK_plan_groups" PRIMARY KEY ("id")
      )`
    );

    // Criar tabela plan_items
    await queryRunner.query(
      `CREATE TABLE "plan_items" (
        "id" SERIAL NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        "planModuleId" integer NOT NULL,
        "groupId" integer,
        "cadastroId" integer NOT NULL,
        "orderIndex" integer NOT NULL DEFAULT 0,
        "active" boolean NOT NULL DEFAULT true,
        CONSTRAINT "PK_plan_items" PRIMARY KEY ("id")
      )`
    );

    // Criar foreign keys
    await queryRunner.query(
      `ALTER TABLE "plan_modules" 
       ADD CONSTRAINT "FK_plan_modules_plan" 
       FOREIGN KEY ("planId") 
       REFERENCES "plans"("id") 
       ON DELETE CASCADE 
       ON UPDATE NO ACTION`
    );

    await queryRunner.query(
      `ALTER TABLE "plan_groups" 
       ADD CONSTRAINT "FK_plan_groups_plan_module" 
       FOREIGN KEY ("planModuleId") 
       REFERENCES "plan_modules"("id") 
       ON DELETE CASCADE 
       ON UPDATE NO ACTION`
    );

    await queryRunner.query(
      `ALTER TABLE "plan_items" 
       ADD CONSTRAINT "FK_plan_items_plan_module" 
       FOREIGN KEY ("planModuleId") 
       REFERENCES "plan_modules"("id") 
       ON DELETE CASCADE 
       ON UPDATE NO ACTION`
    );

    await queryRunner.query(
      `ALTER TABLE "plan_items" 
       ADD CONSTRAINT "FK_plan_items_group" 
       FOREIGN KEY ("groupId") 
       REFERENCES "plan_groups"("id") 
       ON DELETE CASCADE 
       ON UPDATE NO ACTION`
    );

    await queryRunner.query(
      `ALTER TABLE "plan_items" 
       ADD CONSTRAINT "FK_plan_items_cadastro" 
       FOREIGN KEY ("cadastroId") 
       REFERENCES "cadastros"("id") 
       ON DELETE RESTRICT 
       ON UPDATE NO ACTION`
    );

    // Criar índices únicos
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_plan_modules_plan_module" 
       ON "plan_modules" ("planId", "moduleId")`
    );

    // Criar índices para performance
    await queryRunner.query(
      `CREATE INDEX "IDX_plan_modules_planId" ON "plan_modules" ("planId")`
    );

    await queryRunner.query(
      `CREATE INDEX "IDX_plan_modules_orderIndex" ON "plan_modules" ("orderIndex")`
    );

    await queryRunner.query(
      `CREATE INDEX "IDX_plan_groups_planModuleId" ON "plan_groups" ("planModuleId")`
    );

    await queryRunner.query(
      `CREATE INDEX "IDX_plan_groups_orderIndex" ON "plan_groups" ("orderIndex")`
    );

    await queryRunner.query(
      `CREATE INDEX "IDX_plan_items_planModuleId" ON "plan_items" ("planModuleId")`
    );

    await queryRunner.query(
      `CREATE INDEX "IDX_plan_items_groupId" ON "plan_items" ("groupId")`
    );

    await queryRunner.query(
      `CREATE INDEX "IDX_plan_items_cadastroId" ON "plan_items" ("cadastroId")`
    );

    await queryRunner.query(
      `CREATE INDEX "IDX_plan_items_orderIndex" ON "plan_items" ("orderIndex")`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remover índices
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_plan_items_orderIndex"`
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_plan_items_cadastroId"`
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_plan_items_groupId"`
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_plan_items_planModuleId"`
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_plan_groups_orderIndex"`
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_plan_groups_planModuleId"`
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_plan_modules_orderIndex"`
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_plan_modules_planId"`
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_plan_modules_plan_module"`
    );

    // Remover foreign keys
    await queryRunner.query(
      `ALTER TABLE "plan_items" DROP CONSTRAINT IF EXISTS "FK_plan_items_cadastro"`
    );
    await queryRunner.query(
      `ALTER TABLE "plan_items" DROP CONSTRAINT IF EXISTS "FK_plan_items_group"`
    );
    await queryRunner.query(
      `ALTER TABLE "plan_items" DROP CONSTRAINT IF EXISTS "FK_plan_items_plan_module"`
    );
    await queryRunner.query(
      `ALTER TABLE "plan_groups" DROP CONSTRAINT IF EXISTS "FK_plan_groups_plan_module"`
    );
    await queryRunner.query(
      `ALTER TABLE "plan_modules" DROP CONSTRAINT IF EXISTS "FK_plan_modules_plan"`
    );

    // Remover tabelas
    await queryRunner.query(`DROP TABLE IF EXISTS "plan_items"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "plan_groups"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "plan_modules"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "plans"`);
  }
}

