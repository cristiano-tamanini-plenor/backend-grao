import { MigrationInterface, QueryRunner } from "typeorm";

export class MakeCompanyFieldsNullable1763951263317 implements MigrationInterface {
  name = "MakeCompanyFieldsNullable1763951263317";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Tornar legal_representative nullable
    await queryRunner.query(
      `ALTER TABLE "companies" ALTER COLUMN "legal_representative" DROP NOT NULL`
    );

    // Tornar legal_email nullable
    await queryRunner.query(
      `ALTER TABLE "companies" ALTER COLUMN "legal_email" DROP NOT NULL`
    );

    // legal_phone já é nullable, não precisa alterar

    // Tornar client_id nullable
    await queryRunner.query(
      `ALTER TABLE "companies" ALTER COLUMN "client_id" DROP NOT NULL`
    );

    // Tornar client_secret nullable
    await queryRunner.query(
      `ALTER TABLE "companies" ALTER COLUMN "client_secret" DROP NOT NULL`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Reverter legal_representative para NOT NULL
    await queryRunner.query(
      `ALTER TABLE "companies" ALTER COLUMN "legal_representative" SET NOT NULL`
    );

    // Reverter legal_email para NOT NULL
    await queryRunner.query(
      `ALTER TABLE "companies" ALTER COLUMN "legal_email" SET NOT NULL`
    );

    // Reverter client_id para NOT NULL
    await queryRunner.query(
      `ALTER TABLE "companies" ALTER COLUMN "client_id" SET NOT NULL`
    );

    // Reverter client_secret para NOT NULL
    await queryRunner.query(
      `ALTER TABLE "companies" ALTER COLUMN "client_secret" SET NOT NULL`
    );
  }
}































