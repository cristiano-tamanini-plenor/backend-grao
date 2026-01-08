import { MigrationInterface, QueryRunner } from "typeorm";

export class AddMarveeGuidToCompanies1766700000000
  implements MigrationInterface
{
  name = "AddMarveeGuidToCompanies1766700000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Adicionar campo marvee_guid
    await queryRunner.query(
      `ALTER TABLE "companies" 
       ADD COLUMN IF NOT EXISTS "marvee_guid" character varying(255)`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Remover campo marvee_guid
    await queryRunner.query(
      `ALTER TABLE "companies" DROP COLUMN IF EXISTS "marvee_guid"`
    );
  }
}















