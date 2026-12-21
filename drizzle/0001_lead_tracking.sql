CREATE TYPE "public"."lead_source" AS ENUM('legacy', 'contact', 'consultation');
--> statement-breakpoint
CREATE TYPE "public"."lead_status" AS ENUM('new', 'contacted', 'closed');
--> statement-breakpoint
ALTER TABLE "contact_submissions"
ADD COLUMN "status" "lead_status" DEFAULT 'new' NOT NULL;
--> statement-breakpoint
ALTER TABLE "contact_submissions"
ADD COLUMN "source" "lead_source" DEFAULT 'legacy' NOT NULL;