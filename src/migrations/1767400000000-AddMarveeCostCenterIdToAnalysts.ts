import { MigrationInterface, QueryRunner } from "typeorm";

export class AddMarveeCostCenterIdToAnalysts1767400000000 implements MigrationInterface {
  name = "AddMarveeCostCenterIdToAnalysts1767400000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "analyst" ADD "marvee_cost_center_id" integer`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "analyst" DROP COLUMN "marvee_cost_center_id"`
    );
  }
}

