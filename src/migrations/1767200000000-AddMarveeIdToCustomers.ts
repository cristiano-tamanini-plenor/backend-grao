import { MigrationInterface, QueryRunner } from "typeorm";

export class AddMarveeIdToCustomers1767200000000 implements MigrationInterface {
  name = "AddMarveeIdToCustomers1767200000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "customers" ADD "marvee_id" integer`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "customers" DROP COLUMN "marvee_id"`);
  }
}

