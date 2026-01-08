import { MigrationInterface, QueryRunner } from "typeorm";

export class RemoveAvatarFromAnalysts1767500000000 implements MigrationInterface {
  name = "RemoveAvatarFromAnalysts1767500000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "analyst" DROP COLUMN "avatar"`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "analyst" ADD "avatar" character varying`
    );
  }
}











