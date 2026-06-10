-- Make phone nullable, add email index
ALTER TABLE "users" ALTER COLUMN "phone" DROP NOT NULL;

CREATE INDEX IF NOT EXISTS "idx_users_email" ON "users" ("email");