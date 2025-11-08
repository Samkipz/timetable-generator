ALTER TABLE "teachers"
ADD COLUMN "code" integer;

UPDATE "teachers"
SET "code" = 0
WHERE "code" IS NULL;

ALTER TABLE "teachers"
ALTER COLUMN "code" SET NOT NULL;


