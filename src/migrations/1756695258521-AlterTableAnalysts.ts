import { MigrationInterface, QueryRunner } from "typeorm";

export class AlterTableAnalysts1756695258521 implements MigrationInterface {
    name = 'AlterTableAnalysts1756695258521'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "analyst" ALTER COLUMN "end_date" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "analyst" ALTER COLUMN "description" DROP NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "analyst" ALTER COLUMN "description" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "analyst" ALTER COLUMN "end_date" SET NOT NULL`);
    }

}
