import { MigrationInterface, QueryRunner } from "typeorm";

export class ProfileDefaults1797071001310 implements MigrationInterface {
    name = 'ProfileDefaults1797071001310'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Backfill existing rows before applying NOT NULL constraints.
        await queryRunner.query(`UPDATE \`profile\` SET \`gender\` = 1 WHERE \`gender\` IS NULL`);
        await queryRunner.query(`UPDATE \`profile\` SET \`photo\` = 'https://i.pravatar.cc/300' WHERE \`photo\` IS NULL`);
        await queryRunner.query(`UPDATE \`profile\` SET \`address\` = '' WHERE \`address\` IS NULL`);
        await queryRunner.query(`ALTER TABLE \`profile\` CHANGE \`gender\` \`gender\` int NOT NULL DEFAULT '1'`);
        await queryRunner.query(`ALTER TABLE \`profile\` CHANGE \`photo\` \`photo\` varchar(255) NOT NULL DEFAULT 'https://i.pravatar.cc/300'`);
        await queryRunner.query(`ALTER TABLE \`profile\` CHANGE \`address\` \`address\` varchar(255) NOT NULL DEFAULT ''`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`profile\` CHANGE \`address\` \`address\` varchar(255) NULL`);
        await queryRunner.query(`ALTER TABLE \`profile\` CHANGE \`photo\` \`photo\` varchar(255) NULL`);
        await queryRunner.query(`ALTER TABLE \`profile\` CHANGE \`gender\` \`gender\` int NULL`);
    }

}
