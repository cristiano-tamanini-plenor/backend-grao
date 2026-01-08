import { MigrationInterface, QueryRunner } from "typeorm";

export class AddUserIdToAnalysts1767300000000 implements MigrationInterface {
  name = "AddUserIdToAnalysts1767300000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "analyst" ADD "user_id" integer`
    );
    await queryRunner.query(
      `ALTER TABLE "analyst" ADD CONSTRAINT "FK_analyst_user_id" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "analyst" DROP CONSTRAINT "FK_analyst_user_id"`
    );
    await queryRunner.query(`ALTER TABLE "analyst" DROP COLUMN "user_id"`);
  }
}

