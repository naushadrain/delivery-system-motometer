BEGIN;

CREATE TABLE "vendor_product_types" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "vendorId" TEXT NOT NULL REFERENCES "vendors"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "name" TEXT NOT NULL,
    "nameKey" TEXT NOT NULL,
    "mode" "ProductType" NOT NULL
);
CREATE UNIQUE INDEX "vendor_product_types_vendorId_nameKey_key" ON "vendor_product_types"("vendorId", "nameKey");
CREATE UNIQUE INDEX "vendor_product_types_vendorId_id_key" ON "vendor_product_types"("vendorId", "id");

CREATE TABLE "vendor_product_categories" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "vendorId" TEXT NOT NULL REFERENCES "vendors"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    "name" TEXT NOT NULL,
    "nameKey" TEXT NOT NULL
);
CREATE UNIQUE INDEX "vendor_product_categories_vendorId_nameKey_key" ON "vendor_product_categories"("vendorId", "nameKey");
CREATE UNIQUE INDEX "vendor_product_categories_vendorId_id_key" ON "vendor_product_categories"("vendorId", "id");

ALTER TABLE "products" ADD COLUMN "vendorProductTypeId" TEXT, ADD COLUMN "vendorProductCategoryId" TEXT;

INSERT INTO "vendor_product_types" ("id", "vendorId", "name", "nameKey", "mode")
SELECT DISTINCT md5("vendorId" || ':type:' || "productType"::text), "vendorId",
       CASE WHEN "productType" = 'SHOP_PRODUCT' THEN 'Shop product' ELSE 'Customer-provided item' END,
       CASE WHEN "productType" = 'SHOP_PRODUCT' THEN 'shop product' ELSE 'customer-provided item' END,
       "productType"
FROM "products";

INSERT INTO "vendor_product_categories" ("id", "vendorId", "name", "nameKey")
SELECT DISTINCT ON ("vendorId", lower(btrim("category")))
       md5("vendorId" || ':category:' || lower(btrim("category"))),
       "vendorId", btrim("category"), lower(btrim("category"))
FROM "products"
WHERE btrim("category") <> ''
ORDER BY "vendorId", lower(btrim("category")), "createdAt", "id";

UPDATE "products" p
SET "vendorProductTypeId" = t."id"
FROM "vendor_product_types" t
WHERE p."vendorId" = t."vendorId" AND p."productType" = t."mode";

UPDATE "products" p
SET "vendorProductCategoryId" = c."id"
FROM "vendor_product_categories" c
WHERE p."vendorId" = c."vendorId" AND lower(btrim(p."category")) = c."nameKey";

ALTER TABLE "products"
    ADD CONSTRAINT "products_vendorId_vendorProductTypeId_fkey"
        FOREIGN KEY ("vendorId", "vendorProductTypeId") REFERENCES "vendor_product_types"("vendorId", "id"),
    ADD CONSTRAINT "products_vendorId_vendorProductCategoryId_fkey"
        FOREIGN KEY ("vendorId", "vendorProductCategoryId") REFERENCES "vendor_product_categories"("vendorId", "id");
CREATE INDEX "products_vendorId_vendorProductTypeId_idx" ON "products"("vendorId", "vendorProductTypeId");
CREATE INDEX "products_vendorId_vendorProductCategoryId_idx" ON "products"("vendorId", "vendorProductCategoryId");

COMMIT;
