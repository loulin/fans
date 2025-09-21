import { Migration } from '@mikro-orm/migrations';

export class Migration202509220002AddRolesInfrastructure extends Migration {
  async up(): Promise<void> {
    this.addSql(
      "ALTER TABLE \"user_roles\" ADD CONSTRAINT \"user_roles_role_check\" CHECK (role IN ('fan','creator','admin','ops'));",
    );

    this.addSql('ALTER TABLE "creator_profiles" ADD COLUMN "categories" TEXT[] NULL;');

    this.addSql(`
      CREATE TABLE "creator_applications" (
        "id" SERIAL PRIMARY KEY NOT NULL,
        "user_id" INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        "application_type" VARCHAR(20) NOT NULL DEFAULT 'new_creator',
        "status" VARCHAR(20) NOT NULL DEFAULT 'submitted',
        "form" JSONB NOT NULL,
        "reviewer_id" INT REFERENCES users(id) ON DELETE SET NULL,
        "review_notes" TEXT,
        "decision_at" TIMESTAMPTZ,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        CHECK (application_type IN ('new_creator','upgrade'))
      );
    `);
    this.addSql('CREATE INDEX "idx_creator_app_user" ON "creator_applications" ("user_id");');
    this.addSql('CREATE INDEX "idx_creator_app_status" ON "creator_applications" ("status");');
    this.addSql(
      'CREATE UNIQUE INDEX "uq_creator_upgrade_open" ON "creator_applications" ("user_id") WHERE application_type = \'upgrade\' AND status IN (\'submitted\',\'in_review\');',
    );
    this.addSql(
      'CREATE TRIGGER update_creator_applications_updated_at BEFORE UPDATE ON "creator_applications" FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();',
    );
  }

  async down(): Promise<void> {
    this.addSql(
      'DROP TRIGGER IF EXISTS update_creator_applications_updated_at ON "creator_applications";',
    );
    this.addSql('DROP INDEX IF EXISTS "uq_creator_upgrade_open";');
    this.addSql('DROP INDEX IF EXISTS "idx_creator_app_user";');
    this.addSql('DROP INDEX IF EXISTS "idx_creator_app_status";');
    this.addSql('DROP TABLE IF EXISTS "creator_applications";');

    this.addSql('ALTER TABLE "creator_profiles" DROP COLUMN IF EXISTS "categories";');
    this.addSql('ALTER TABLE "user_roles" DROP CONSTRAINT IF EXISTS "user_roles_role_check";');
  }
}
