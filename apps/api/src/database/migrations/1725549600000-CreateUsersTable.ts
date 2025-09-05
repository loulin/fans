import { MigrationInterface, QueryRunner, Table, Index } from 'typeorm';

export class CreateUsersTable1725549600000 implements MigrationInterface {
  name = 'CreateUsersTable1725549600000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create ENUM types
    await queryRunner.query(`
      CREATE TYPE "user_role" AS ENUM('creator', 'fan', 'admin');
    `);

    await queryRunner.query(`
      CREATE TYPE "user_status" AS ENUM('active', 'inactive', 'suspended');
    `);

    await queryRunner.query(`
      CREATE TYPE "verification_status" AS ENUM('unverified', 'email_verified', 'fully_verified');
    `);

    // Create users table
    await queryRunner.createTable(
      new Table({
        name: 'users',
        columns: [
          {
            name: 'id',
            type: 'serial',
            isPrimary: true,
          },
          {
            name: 'email',
            type: 'varchar',
            length: '255',
            isUnique: true,
            isNullable: false,
          },
          {
            name: 'phone',
            type: 'varchar',
            length: '255',
            isNullable: true,
          },
          {
            name: 'password',
            type: 'varchar',
            length: '255',
            isNullable: false,
          },
          {
            name: 'role',
            type: 'user_role',
            default: "'fan'",
            isNullable: false,
          },
          {
            name: 'status',
            type: 'user_status',
            default: "'active'",
            isNullable: false,
          },
          {
            name: 'verificationStatus',
            type: 'verification_status',
            default: "'unverified'",
            isNullable: false,
          },
          {
            name: 'profile',
            type: 'jsonb',
            isNullable: true,
          },
          {
            name: 'emailVerificationToken',
            type: 'varchar',
            length: '255',
            isNullable: true,
          },
          {
            name: 'emailVerifiedAt',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'resetPasswordToken',
            type: 'varchar',
            length: '255',
            isNullable: true,
          },
          {
            name: 'resetPasswordExpiresAt',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'lastLoginAt',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'createdAt',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            isNullable: false,
          },
          {
            name: 'updatedAt',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
            onUpdate: 'CURRENT_TIMESTAMP',
            isNullable: false,
          },
        ],
      }),
      true,
    );

    // Create indexes for performance
    await queryRunner.createIndex(
      'users',
      new Index({
        name: 'IDX_users_email',
        columnNames: ['email'],
        isUnique: true,
      }),
    );

    await queryRunner.createIndex(
      'users',
      new Index({
        name: 'IDX_users_role_status',
        columnNames: ['role', 'status'],
      }),
    );

    await queryRunner.createIndex(
      'users',
      new Index({
        name: 'IDX_users_created_at',
        columnNames: ['createdAt'],
      }),
    );

    await queryRunner.createIndex(
      'users',
      new Index({
        name: 'IDX_users_email_verification_token',
        columnNames: ['emailVerificationToken'],
      }),
    );

    await queryRunner.createIndex(
      'users',
      new Index({
        name: 'IDX_users_reset_password_token',
        columnNames: ['resetPasswordToken'],
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop indexes
    await queryRunner.dropIndex('users', 'IDX_users_reset_password_token');
    await queryRunner.dropIndex('users', 'IDX_users_email_verification_token');
    await queryRunner.dropIndex('users', 'IDX_users_created_at');
    await queryRunner.dropIndex('users', 'IDX_users_role_status');
    await queryRunner.dropIndex('users', 'IDX_users_email');

    // Drop table
    await queryRunner.dropTable('users');

    // Drop ENUM types
    await queryRunner.query(`DROP TYPE "verification_status"`);
    await queryRunner.query(`DROP TYPE "user_status"`);
    await queryRunner.query(`DROP TYPE "user_role"`);
  }
}
