import { Migration } from '@mikro-orm/migrations';

export class Migration20250905000001_CreateUsersTable extends Migration {
  async up(): Promise<void> {
    // Create ENUM types
    this.addSql(`CREATE TYPE "user_role" AS ENUM('creator', 'fan', 'admin');`);
    this.addSql(`CREATE TYPE "user_status" AS ENUM('active', 'inactive', 'suspended');`);
    this.addSql(
      `CREATE TYPE "verification_status" AS ENUM('unverified', 'email_verified', 'fully_verified');`,
    );

    // Create users table
    this.addSql(`CREATE TABLE "users" (
      "id" SERIAL PRIMARY KEY NOT NULL,
      "email" VARCHAR(255) UNIQUE NOT NULL,
      "phone" VARCHAR(255),
      "password" VARCHAR(255) NOT NULL,
      "role" "user_role" DEFAULT 'fan' NOT NULL,
      "status" "user_status" DEFAULT 'active' NOT NULL,
      "verification_status" "verification_status" DEFAULT 'unverified' NOT NULL,
      "profile" JSONB,
      "email_verification_token" VARCHAR(255),
      "email_verified_at" TIMESTAMPTZ,
      "reset_password_token" VARCHAR(255),
      "reset_password_expires_at" TIMESTAMPTZ,
      "last_login_at" TIMESTAMPTZ,
      "created_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL,
      "updated_at" TIMESTAMPTZ DEFAULT NOW() NOT NULL
    );`);

    // Create indexes for performance
    this.addSql(`CREATE UNIQUE INDEX "idx_users_email" ON "users" ("email");`);
    this.addSql(`CREATE INDEX "idx_users_role_status" ON "users" ("role", "status");`);
    this.addSql(`CREATE INDEX "idx_users_created_at" ON "users" ("created_at");`);
    this.addSql(
      `CREATE INDEX "idx_users_email_verification_token" ON "users" ("email_verification_token");`,
    );
    this.addSql(
      `CREATE INDEX "idx_users_reset_password_token" ON "users" ("reset_password_token");`,
    );

    // Create trigger for automatic updated_at
    this.addSql(`
      CREATE OR REPLACE FUNCTION update_updated_at_column()
      RETURNS TRIGGER AS $$
      BEGIN
          NEW.updated_at = NOW();
          RETURN NEW;
      END;
      $$ language 'plpgsql';
    `);

    this.addSql(`
      CREATE TRIGGER update_users_updated_at
      BEFORE UPDATE ON "users"
      FOR EACH ROW
      EXECUTE FUNCTION update_updated_at_column();
    `);
  }

  async down(): Promise<void> {
    // Drop trigger and function
    this.addSql(`DROP TRIGGER IF EXISTS update_users_updated_at ON "users";`);
    this.addSql(`DROP FUNCTION IF EXISTS update_updated_at_column();`);

    // Drop indexes
    this.addSql(`DROP INDEX IF EXISTS "idx_users_reset_password_token";`);
    this.addSql(`DROP INDEX IF EXISTS "idx_users_email_verification_token";`);
    this.addSql(`DROP INDEX IF EXISTS "idx_users_created_at";`);
    this.addSql(`DROP INDEX IF EXISTS "idx_users_role_status";`);
    this.addSql(`DROP INDEX IF EXISTS "idx_users_email";`);

    // Drop table
    this.addSql(`DROP TABLE IF EXISTS "users";`);

    // Drop ENUM types
    this.addSql(`DROP TYPE IF EXISTS "verification_status";`);
    this.addSql(`DROP TYPE IF EXISTS "user_status";`);
    this.addSql(`DROP TYPE IF EXISTS "user_role";`);
  }
}
