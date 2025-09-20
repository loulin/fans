import { Migration } from '@mikro-orm/migrations';

export class Migration202509180001_IdentityAuthInit extends Migration {
  async up(): Promise<void> {
    // users
    this.addSql(`CREATE TABLE "users" (
      "id" SERIAL PRIMARY KEY NOT NULL,
      "profile" JSONB,
      "status" VARCHAR(20) NOT NULL DEFAULT 'active',
      "deleted_at" TIMESTAMPTZ,
      "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );`);
    this.addSql(`CREATE INDEX "idx_users_created_at" ON "users" ("created_at");`);

    // auth_identities
    this.addSql(`CREATE TABLE "auth_identities" (
      "id" SERIAL PRIMARY KEY NOT NULL,
      "user_id" INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      "provider" VARCHAR(20) NOT NULL,
      "identifier" VARCHAR(255) NOT NULL,
      "secret_hash" VARCHAR(255),
      "verified" BOOLEAN NOT NULL DEFAULT false,
      "metadata" JSONB,
      "last_login_at" TIMESTAMPTZ,
      "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE ("provider", "identifier")
    );`);
    this.addSql(`CREATE INDEX "idx_auth_user" ON "auth_identities" ("user_id");`);
    this.addSql(`CREATE INDEX "idx_auth_provider" ON "auth_identities" ("provider");`);

    // user_roles
    this.addSql(`CREATE TABLE "user_roles" (
      "user_id" INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      "role" VARCHAR(20) NOT NULL,
      "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY("user_id", "role")
    );`);
    this.addSql(`CREATE INDEX "idx_roles_role" ON "user_roles" ("role");`);

    // creator_profiles
    this.addSql(`CREATE TABLE "creator_profiles" (
      "user_id" INT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      "tier" VARCHAR(20) NOT NULL DEFAULT 'newcomer',
      "status" VARCHAR(20) NOT NULL DEFAULT 'draft',
      "bio" TEXT,
      "portfolio" JSONB,
      "social_links" JSONB,
      "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );`);

    // refresh_tokens
    this.addSql(`CREATE TABLE "refresh_tokens" (
      "id" SERIAL PRIMARY KEY NOT NULL,
      "user_id" INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      "identity_id" INT REFERENCES auth_identities(id) ON DELETE SET NULL,
      "token_hash" VARCHAR(255) NOT NULL,
      "expires_at" TIMESTAMPTZ NOT NULL,
      "revoked_at" TIMESTAMPTZ,
      "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );`);
    this.addSql(`CREATE INDEX "idx_refresh_user" ON "refresh_tokens" ("user_id");`);
    this.addSql(`CREATE INDEX "idx_refresh_identity" ON "refresh_tokens" ("identity_id");`);

    // audit_logs
    this.addSql(`CREATE TABLE "audit_logs" (
      "id" SERIAL PRIMARY KEY NOT NULL,
      "actor_user_id" INT REFERENCES users(id) ON DELETE SET NULL,
      "action" VARCHAR(100) NOT NULL,
      "target_type" VARCHAR(50),
      "target_id" INT,
      "metadata" JSONB,
      "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );`);
    this.addSql(`CREATE INDEX "idx_audit_actor" ON "audit_logs" ("actor_user_id");`);
    this.addSql(`CREATE INDEX "idx_audit_created_at" ON "audit_logs" ("created_at");`);

    // trigger for updated_at
    this.addSql(`
      CREATE OR REPLACE FUNCTION update_updated_at_column()
      RETURNS TRIGGER AS $$
      BEGIN
          NEW.updated_at = NOW();
          RETURN NEW;
      END;
      $$ language 'plpgsql';
    `);
    this.addSql(
      `CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON "users" FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();`,
    );
    this.addSql(
      `CREATE TRIGGER update_auth_identities_updated_at BEFORE UPDATE ON "auth_identities" FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();`,
    );
    this.addSql(
      `CREATE TRIGGER update_creator_profiles_updated_at BEFORE UPDATE ON "creator_profiles" FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();`,
    );
  }

  async down(): Promise<void> {
    this.addSql(`DROP TRIGGER IF EXISTS update_creator_profiles_updated_at ON "creator_profiles";`);
    this.addSql(`DROP TRIGGER IF EXISTS update_auth_identities_updated_at ON "auth_identities";`);
    this.addSql(`DROP TRIGGER IF EXISTS update_users_updated_at ON "users";`);
    this.addSql(`DROP FUNCTION IF EXISTS update_updated_at_column();`);

    this.addSql('DROP TABLE IF EXISTS "audit_logs";');
    this.addSql('DROP TABLE IF EXISTS "refresh_tokens";');
    this.addSql('DROP TABLE IF EXISTS "creator_profiles";');
    this.addSql('DROP TABLE IF EXISTS "user_roles";');
    this.addSql('DROP TABLE IF EXISTS "auth_identities";');
    this.addSql('DROP TABLE IF EXISTS "users";');
  }
}
