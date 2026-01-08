import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateTableModules1765700000000 implements MigrationInterface {
  name = "CreateTableModules1765700000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "modules" (
        "id" SERIAL NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        "name" character varying(255) NOT NULL,
        "description" text,
        "code" character varying(100) NOT NULL,
        "icon" character varying(100),
        "active" boolean NOT NULL DEFAULT true,
        "parentId" integer,
        "allowedRoles" text[] NOT NULL DEFAULT '{}',
        CONSTRAINT "PK_modules" PRIMARY KEY ("id")
      )`
    );

    // Criar índice único para code
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_modules_code" ON "modules" ("code")`
    );

    // Criar índice para parentId para melhor performance em consultas hierárquicas
    await queryRunner.query(
      `CREATE INDEX "IDX_modules_parentId" ON "modules" ("parentId")`
    );

    // Criar índice para active para melhor performance em filtros
    await queryRunner.query(
      `CREATE INDEX "IDX_modules_active" ON "modules" ("active")`
    );

    // Criar foreign key para parentId (self-referencing)
    await queryRunner.query(
      `ALTER TABLE "modules" 
       ADD CONSTRAINT "FK_modules_parent" 
       FOREIGN KEY ("parentId") 
       REFERENCES "modules"("id") 
       ON DELETE SET NULL 
       ON UPDATE NO ACTION`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remover foreign key
    await queryRunner.query(
      `ALTER TABLE "modules" DROP CONSTRAINT IF EXISTS "FK_modules_parent"`
    );

    // Remover índices
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_modules_active"`
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_modules_parentId"`
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_modules_code"`
    );

    // Remover tabela
    await queryRunner.query(`DROP TABLE IF EXISTS "modules"`);
  }
}

