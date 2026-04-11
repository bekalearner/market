-- 1. Orders: make last_name nullable
ALTER TABLE "orders" ALTER COLUMN "last_name" DROP NOT NULL;

-- 2. Remove product variants
ALTER TABLE "order_items" DROP CONSTRAINT "order_items_variant_id_fkey";
ALTER TABLE "product_variants" DROP CONSTRAINT "product_variants_product_id_fkey";
ALTER TABLE "order_items" DROP COLUMN "variant_id", DROP COLUMN "variant_name";
DROP TABLE "product_variants";

-- 3. Update user roles: add SUPERADMIN/SELLER, remove VIEWER
BEGIN;
CREATE TYPE "UserRole_new" AS ENUM ('SUPERADMIN', 'ADMIN', 'EDITOR', 'SELLER');
ALTER TABLE "users" ALTER COLUMN "role" DROP DEFAULT;
ALTER TABLE "users" ALTER COLUMN "role" TYPE "UserRole_new"
  USING (CASE WHEN "role"::text = 'VIEWER' THEN 'SELLER'::"UserRole_new" ELSE "role"::text::"UserRole_new" END);
ALTER TYPE "UserRole" RENAME TO "UserRole_old";
ALTER TYPE "UserRole_new" RENAME TO "UserRole";
DROP TYPE "UserRole_old";
ALTER TABLE "users" ALTER COLUMN "role" SET DEFAULT 'SELLER';
COMMIT;

-- 4. Delivery methods: add requires_address flag
ALTER TABLE "delivery_methods" ADD COLUMN "requires_address" BOOLEAN NOT NULL DEFAULT false;
