import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateTableChargeSaleLinks1766900000000 implements MigrationInterface {
  name = "CreateTableChargeSaleLinks1766900000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "charge_sale_links" (
        "id" SERIAL NOT NULL,
        "charge_id" varchar(255) NOT NULL,
        "marvee_sale_id" varchar(255) NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_charge_sale_links" PRIMARY KEY ("id")
      )`
    );

    // Criar índice único para evitar duplicatas de charge_id
    await queryRunner.query(
      `CREATE UNIQUE INDEX "IDX_charge_sale_links_charge_id" ON "charge_sale_links" ("charge_id")`
    );

    // Criar índice para marvee_sale_id para melhor performance em buscas
    await queryRunner.query(
      `CREATE INDEX "IDX_charge_sale_links_marvee_sale_id" ON "charge_sale_links" ("marvee_sale_id")`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remover índices
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_charge_sale_links_marvee_sale_id"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_charge_sale_links_charge_id"`);

    // Remover tabela
    await queryRunner.query(`DROP TABLE IF EXISTS "charge_sale_links"`);
  }
}

