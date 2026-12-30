-- Prices are stored in dollars as the admin types them (13.00), not in cents (1300).
-- Hand-written: converts existing values instead of dropping the columns. The CHECKs on
-- these columns (plans_price_matches_type, modules_sale_needs_price) follow the rename.

ALTER TABLE "plans" ALTER COLUMN "price_usd_cents" TYPE DECIMAL(10,2) USING "price_usd_cents" / 100.0;
ALTER TABLE "plans" RENAME COLUMN "price_usd_cents" TO "price_usd";

ALTER TABLE "modules" ALTER COLUMN "price_usd_cents" TYPE DECIMAL(10,2) USING "price_usd_cents" / 100.0;
ALTER TABLE "modules" RENAME COLUMN "price_usd_cents" TO "price_usd";

ALTER TABLE "price_changes" ALTER COLUMN "old_cents" TYPE DECIMAL(10,2) USING "old_cents" / 100.0;
ALTER TABLE "price_changes" RENAME COLUMN "old_cents" TO "old_price";
ALTER TABLE "price_changes" ALTER COLUMN "new_cents" TYPE DECIMAL(10,2) USING "new_cents" / 100.0;
ALTER TABLE "price_changes" RENAME COLUMN "new_cents" TO "new_price";
