import { MigrationInterface, QueryRunner } from "typeorm";

export class AlterTableCustomers1756779131090 implements MigrationInterface {
    name = 'AlterTableCustomers1756779131090'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "customers" ADD "avatar" character varying(500)`);
        await queryRunner.query(`ALTER TABLE "customers" ADD "analyst_id" integer`);
        await queryRunner.query(`ALTER TABLE "customers" ADD CONSTRAINT "FK_a2d1c86cdee25cb3ec6d2cd2014" FOREIGN KEY ("analyst_id") REFERENCES "analyst"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "customers" DROP CONSTRAINT "FK_a2d1c86cdee25cb3ec6d2cd2014"`);
        await queryRunner.query(`ALTER TABLE "customers" DROP COLUMN "analyst_id"`);
        await queryRunner.query(`ALTER TABLE "customers" DROP COLUMN "avatar"`);
    }

}
