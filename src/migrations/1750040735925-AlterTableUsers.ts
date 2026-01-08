import { MigrationInterface, QueryRunner } from 'typeorm';

export class AlterTableUsers1750040735925 implements MigrationInterface {
  name = 'AlterTableUsers1750040735925';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" RENAME COLUMN "type_users" TO "type_user"`,
    );
    await queryRunner.query(
      `ALTER TYPE "public"."users_type_users_enum" RENAME TO "users_type_user_enum"`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TYPE "public"."users_type_user_enum" RENAME TO "users_type_users_enum"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" RENAME COLUMN "type_user" TO "type_users"`,
    );
  }
}
