import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  // Add AI-related fields to existing tables
  await db.execute(sql`
    -- Add AI fields to blog table
    ALTER TABLE "cms"."blog" 
    ADD COLUMN IF NOT EXISTS "generate_from_a_i" boolean DEFAULT false,
    ADD COLUMN IF NOT EXISTS "ai_source_title" varchar,
    ADD COLUMN IF NOT EXISTS "ai_source_description" varchar;
    
    -- Add AI fields to email table
    ALTER TABLE "cms"."email" 
    ADD COLUMN IF NOT EXISTS "generate_from_a_i" boolean DEFAULT false,
    ADD COLUMN IF NOT EXISTS "ai_source_title" varchar,
    ADD COLUMN IF NOT EXISTS "ai_source_description" varchar;
    
    -- Add AI fields to faqs table
    ALTER TABLE "cms"."faqs" 
    ADD COLUMN IF NOT EXISTS "generate_from_a_i" boolean DEFAULT false,
    ADD COLUMN IF NOT EXISTS "ai_source_title" varchar,
    ADD COLUMN IF NOT EXISTS "ai_source_description" varchar;
    
    -- Add AI fields to help table
    ALTER TABLE "cms"."help" 
    ADD COLUMN IF NOT EXISTS "generate_from_a_i" boolean DEFAULT false,
    ADD COLUMN IF NOT EXISTS "ai_source_title" varchar,
    ADD COLUMN IF NOT EXISTS "ai_source_description" varchar;
  `)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  // Remove AI-related fields from tables
  await db.execute(sql`
    -- Remove AI fields from blog table
    ALTER TABLE "cms"."blog" 
    DROP COLUMN IF EXISTS "generate_from_a_i",
    DROP COLUMN IF EXISTS "ai_source_title",
    DROP COLUMN IF EXISTS "ai_source_description";
    
    -- Remove AI fields from email table
    ALTER TABLE "cms"."email" 
    DROP COLUMN IF EXISTS "generate_from_a_i",
    DROP COLUMN IF EXISTS "ai_source_title",
    DROP COLUMN IF EXISTS "ai_source_description";
    
    -- Remove AI fields from faqs table
    ALTER TABLE "cms"."faqs" 
    DROP COLUMN IF EXISTS "generate_from_a_i",
    DROP COLUMN IF EXISTS "ai_source_title",
    DROP COLUMN IF EXISTS "ai_source_description";
    
    -- Remove AI fields from help table
    ALTER TABLE "cms"."help" 
    DROP COLUMN IF EXISTS "generate_from_a_i",
    DROP COLUMN IF EXISTS "ai_source_title",
    DROP COLUMN IF EXISTS "ai_source_description";
  `)
}
