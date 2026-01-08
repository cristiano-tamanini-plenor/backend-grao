import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateTableProjects1764124000000 implements MigrationInterface {
  name = "CreateTableProjects1764124000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "projects" (
        "id" SERIAL NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        "company_id" integer NOT NULL,
        "nome" character varying(255) NOT NULL,
        "descricao_detalhada" text,
        "data_inicial" date NOT NULL,
        "data_final" date,
        "status" boolean NOT NULL DEFAULT true,
        "logomarca_url" character varying(500),
        "imagem_banner_url" character varying(500),
        "centro_custo_id" character varying(255),
        CONSTRAINT "PK_projects" PRIMARY KEY ("id")
      )`
    );

    // Criar foreign key para companies
    await queryRunner.query(
      `ALTER TABLE "projects" 
       ADD CONSTRAINT "FK_projects_company" 
       FOREIGN KEY ("company_id") 
       REFERENCES "companies"("id") 
       ON DELETE CASCADE 
       ON UPDATE NO ACTION`
    );

    // Criar índice para melhor performance
    await queryRunner.query(
      `CREATE INDEX "IDX_projects_company_id" ON "projects" ("company_id")`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remover índice
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_projects_company_id"`
    );

    // Remover foreign key
    await queryRunner.query(
      `ALTER TABLE "projects" DROP CONSTRAINT IF EXISTS "FK_projects_company"`
    );

    // Remover tabela
    await queryRunner.query(`DROP TABLE IF EXISTS "projects"`);
  }
}

