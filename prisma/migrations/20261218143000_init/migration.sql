-- CreateTable
CREATE TABLE "CabinetOrder" (
    "id" TEXT NOT NULL,
    "reference" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "locale" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "space" TEXT NOT NULL,
    "style" TEXT NOT NULL,
    "material" TEXT NOT NULL,
    "size" TEXT NOT NULL,
    "timeline" TEXT NOT NULL,
    "island" BOOLEAN NOT NULL DEFAULT false,
    "tallUnits" BOOLEAN NOT NULL DEFAULT false,
    "stoneTop" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT NOT NULL DEFAULT '',
    "status" TEXT NOT NULL DEFAULT 'new',

    CONSTRAINT "CabinetOrder_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CabinetOrder_reference_key" ON "CabinetOrder"("reference");

-- CreateIndex
CREATE INDEX "CabinetOrder_createdAt_idx" ON "CabinetOrder"("createdAt");
