import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateTableAnalysts1756689426160 implements MigrationInterface {
    name = 'CreateTableAnalysts1756689426160'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "analyst" ("id" SERIAL NOT NULL, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "name" character varying(255) NOT NULL, "email" character varying(255) NOT NULL, "avatar" character varying NOT NULL, "status" boolean NOT NULL DEFAULT true, "role" character varying(255) NOT NULL, "sector" character varying(255) NOT NULL, "start_date" date NOT NULL, "end_date" date NOT NULL, "description" character varying(255) NOT NULL, CONSTRAINT "PK_c934bb99508d0c1f08d082ac6ce" PRIMARY KEY ("id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "analyst"`);
    }

}
