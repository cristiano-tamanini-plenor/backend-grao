import { MigrationInterface, QueryRunner } from 'typeorm';

export class AlterTableUsers1750385651298 implements MigrationInterface {
  name = 'AlterTableUsers1750385651298';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" ADD "status" boolean NOT NULL DEFAULT true`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "status"`);
  }
}
