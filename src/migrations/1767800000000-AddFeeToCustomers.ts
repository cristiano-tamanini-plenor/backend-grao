import { MigrationInterface, QueryRunner } from "typeorm";

export class AddFeeToCustomers1767800000000 implements MigrationInterface {
  name = "AddFeeToCustomers1767800000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "customers" ADD "fee" decimal(10,2)`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "customers" DROP COLUMN "fee"`);
  }
}

