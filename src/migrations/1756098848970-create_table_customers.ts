import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateTableCustomers1756098848970 implements MigrationInterface {
  name = "CreateTableCustomers1756098848970";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "customers" (
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(), 
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), 
        "id" SERIAL NOT NULL, 
        "name" character varying(255) NOT NULL, 
        "fantasy_name" character varying(255) NOT NULL, 
        "guid_marvee" character varying NOT NULL, 
        "status" boolean NOT NULL DEFAULT true, 
        "date_initial" date NOT NULL, 
        "date_final" date, 
        CONSTRAINT "PK_133ec679a801fab5e070f73d3ea" PRIMARY KEY ("id"))`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "customers"`);
  }
}
