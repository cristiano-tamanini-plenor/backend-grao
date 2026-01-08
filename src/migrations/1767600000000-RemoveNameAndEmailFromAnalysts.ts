import { MigrationInterface, QueryRunner } from "typeorm";

export class RemoveNameAndEmailFromAnalysts1767600000000 implements MigrationInterface {
  name = "RemoveNameAndEmailFromAnalysts1767600000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "analyst" DROP COLUMN "name"`
    );
    await queryRunner.query(
      `ALTER TABLE "analyst" DROP COLUMN "email"`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "analyst" ADD "email" character varying(255) NOT NULL`
    );
    await queryRunner.query(
      `ALTER TABLE "analyst" ADD "name" character varying(255) NOT NULL`
    );
  }
}

