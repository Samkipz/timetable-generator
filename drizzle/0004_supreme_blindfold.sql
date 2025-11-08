CREATE TABLE "lesson_requirements" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"timetable_id" uuid NOT NULL,
	"class_id" uuid NOT NULL,
	"class_name" varchar(255) NOT NULL,
	"class_stream" varchar(64),
	"subject_ids" jsonb NOT NULL,
	"is_group_lesson" boolean DEFAULT false NOT NULL,
	"group_name" varchar(64),
	"times_per_week" integer NOT NULL,
	"duration_type" varchar(20) NOT NULL,
	"single_periods" integer,
	"double_periods" integer,
	"teacher_ids" jsonb NOT NULL,
	"preferences" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "lessons" ADD COLUMN "requirement_id" uuid;--> statement-breakpoint
ALTER TABLE "lesson_requirements" ADD CONSTRAINT "lesson_requirements_timetable_id_timetables_id_fk" FOREIGN KEY ("timetable_id") REFERENCES "public"."timetables"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lesson_requirements" ADD CONSTRAINT "lesson_requirements_class_id_classes_id_fk" FOREIGN KEY ("class_id") REFERENCES "public"."classes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lessons" ADD CONSTRAINT "lessons_requirement_id_lesson_requirements_id_fk" FOREIGN KEY ("requirement_id") REFERENCES "public"."lesson_requirements"("id") ON DELETE set null ON UPDATE no action;