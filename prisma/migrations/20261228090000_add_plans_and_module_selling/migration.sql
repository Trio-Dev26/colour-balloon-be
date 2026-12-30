
-- CreateEnum
CREATE TYPE "plan_audience" AS ENUM ('LEARNER', 'TEACHER');

-- CreateEnum
CREATE TYPE "plan_type" AS ENUM ('FREE', 'PAID');

-- AlterTable
ALTER TABLE "modules" ADD COLUMN     "for_sale" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "price_usd_cents" INTEGER;

-- CreateTable
CREATE TABLE "plans" (
    "id" UUID NOT NULL,
    "audience" "plan_audience" NOT NULL,
    "type" "plan_type" NOT NULL,
    "name_en" VARCHAR NOT NULL,
    "name_my" VARCHAR NOT NULL,
    "description_en" VARCHAR,
    "description_my" VARCHAR,
    "duration_days" INTEGER NOT NULL,
    "price_usd_cents" INTEGER,
    "sequence" INTEGER NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "plans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "price_changes" (
    "id" UUID NOT NULL,
    "plan_id" UUID,
    "module_id" UUID,
    "currency" VARCHAR(3) NOT NULL DEFAULT 'USD',
    "old_cents" INTEGER,
    "new_cents" INTEGER NOT NULL,
    "changed_by_id" UUID NOT NULL,
    "changed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "price_changes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "plans_audience_sequence_idx" ON "plans"("audience", "sequence");

-- CreateIndex
CREATE UNIQUE INDEX "plans_one_active_free_per_audience" ON "plans"("audience") WHERE (type = 'FREE' AND active);

-- CreateIndex
CREATE INDEX "price_changes_plan_id_idx" ON "price_changes"("plan_id");

-- CreateIndex
CREATE INDEX "price_changes_module_id_idx" ON "price_changes"("module_id");

-- AddForeignKey
ALTER TABLE "price_changes" ADD CONSTRAINT "price_changes_plan_id_fkey" FOREIGN KEY ("plan_id") REFERENCES "plans"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "price_changes" ADD CONSTRAINT "price_changes_module_id_fkey" FOREIGN KEY ("module_id") REFERENCES "modules"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "price_changes" ADD CONSTRAINT "price_changes_changed_by_id_fkey" FOREIGN KEY ("changed_by_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


-- Hand-written checks (Plans & Payment spec). The services return friendlier errors first; these are the backstop.
ALTER TABLE "plans" ADD CONSTRAINT "plans_price_matches_type"
  CHECK ((type = 'FREE' AND price_usd_cents IS NULL) OR (type = 'PAID' AND price_usd_cents > 0));
ALTER TABLE "plans" ADD CONSTRAINT "plans_duration_positive" CHECK (duration_days > 0);
-- R7: a module on sale needs a USD price.
ALTER TABLE "modules" ADD CONSTRAINT "modules_sale_needs_price"
  CHECK (NOT for_sale OR price_usd_cents > 0);
ALTER TABLE "price_changes" ADD CONSTRAINT "price_changes_one_target"
  CHECK ((plan_id IS NULL) <> (module_id IS NULL));
