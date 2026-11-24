CREATE TABLE "vendor_registration_limits" (
    "deviceId" UUID NOT NULL,
    "attempts" TIMESTAMPTZ(3)[] NOT NULL,
    CONSTRAINT "vendor_registration_limits_pkey" PRIMARY KEY ("deviceId")
);
