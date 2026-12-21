import { type MigrateUpArgs, type MigrateDownArgs, sql } from "@payloadcms/db-postgres";
import { SERVICE_EXAMPLES } from "../content/service-examples";

// The data can be staged before the website release. Leave any subsequent
// editor selections alone when the migration is recorded at startup.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "services_rels" (
      "id" serial PRIMARY KEY NOT NULL,
      "order" integer,
      "parent_id" integer NOT NULL CONSTRAINT "services_rels_parent_fk" REFERENCES "public"."services"("id") ON DELETE CASCADE,
      "path" varchar NOT NULL,
      "projects_id" integer CONSTRAINT "services_rels_projects_fk" REFERENCES "public"."projects"("id") ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS "services_rels_order_idx" ON "services_rels" ("order");
    CREATE INDEX IF NOT EXISTS "services_rels_parent_idx" ON "services_rels" ("parent_id");
    CREATE INDEX IF NOT EXISTS "services_rels_path_idx" ON "services_rels" ("path");
    CREATE INDEX IF NOT EXISTS "services_rels_projects_id_idx" ON "services_rels" ("projects_id");
  `);
  await db.execute(sql`
    INSERT INTO services_rels ("order", parent_id, path, projects_id)
    SELECT work.position, s.id, 'examples', p.id
    FROM jsonb_each(${JSON.stringify(SERVICE_EXAMPLES)}::jsonb) AS seed(service, projects)
    CROSS JOIN LATERAL jsonb_array_elements_text(seed.projects) WITH ORDINALITY AS work(slug, position)
    JOIN services s ON s.slug = seed.service AND s.published
    JOIN projects p ON p.slug = work.slug AND p.published
    WHERE NOT EXISTS (
      SELECT FROM services_rels r WHERE r.parent_id = s.id AND r.path = 'examples'
    )
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`DROP TABLE "services_rels";`);
}
