import { MigrationInterface, QueryRunner } from "typeorm";

export class AddPasswordHash1795698745333 implements MigrationInterface {
    name = 'AddPasswordHash1795698745333'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ADD "password_hash" character varying(255)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "password_hash"`);
    }

}
