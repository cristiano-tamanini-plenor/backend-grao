import { MigrationInterface, QueryRunner } from "typeorm";

export class AlterTableAnalysts1756695217231 implements MigrationInterface {
    name = 'AlterTableAnalysts1756695217231'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "analyst" ALTER COLUMN "avatar" DROP NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "analyst" ALTER COLUMN "avatar" SET NOT NULL`);
    }

}
