import { MigrationInterface, QueryRunner } from 'typeorm';

export class AlterTableUsers1750035596789 implements MigrationInterface {
  name = 'AlterTableUsers1750035596789';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."users_type_users_enum" AS ENUM('owner', 'admin', 'developer', 'guest')`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD "type_users" "public"."users_type_users_enum" NOT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "type_users"`);
    await queryRunner.query(`DROP TYPE "public"."users_type_users_enum"`);
  }
}
