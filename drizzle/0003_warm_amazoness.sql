ALTER TABLE "lessons" ALTER COLUMN "formats" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "lessons" ADD COLUMN "day" varchar(20);--> statement-breakpoint
ALTER TABLE "lessons" ADD COLUMN "period_start" integer;--> statement-breakpoint
ALTER TABLE "lessons" ADD COLUMN "period_end" integer;--> statement-breakpoint
ALTER TABLE "lessons" ADD COLUMN "subject_ids" jsonb;--> statement-breakpoint
ALTER TABLE "lessons" ADD COLUMN "teacher_ids" jsonb;--> statement-breakpoint
ALTER TABLE "lessons" ADD COLUMN "room_id" varchar(64);--> statement-breakpoint
ALTER TABLE "lessons" ADD COLUMN "lesson_type" varchar(64);--> statement-breakpoint
ALTER TABLE "lessons" ADD COLUMN "notes" varchar(512);--> statement-breakpoint
ALTER TABLE "lessons" ADD COLUMN "group_id" varchar(64);