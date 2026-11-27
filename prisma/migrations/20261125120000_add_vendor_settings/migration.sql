ALTER TABLE "users"
    ADD COLUMN "sessionVersion" INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN "deletedAt" TIMESTAMP(3);

ALTER TABLE "vendors"
    ADD COLUMN "orderNotifications" BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN "deliveryNotifications" BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN "paymentNotifications" BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN "defaultVehicle" TEXT NOT NULL DEFAULT 'BIKE',
    ADD COLUMN "defaultPickupAddress" TEXT,
    ADD COLUMN "deliveryInstructions" TEXT,
    ADD CONSTRAINT "vendors_default_vehicle_check" CHECK ("defaultVehicle" IN ('BIKE', 'VAN'));
