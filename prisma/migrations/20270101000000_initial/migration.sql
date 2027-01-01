-- CreateEnum
CREATE TYPE "PurchaseStatus" AS ENUM ('PENDING', 'PAID', 'FAILED');

-- CreateEnum
CREATE TYPE "AssetType" AS ENUM ('ZIP', 'PDF', 'VIDEO', 'OTHER');

-- CreateTable
CREATE TABLE "Purchase" (
    "id" TEXT NOT NULL,
    "checkoutKey" TEXT NOT NULL,
    "referenceId" TEXT NOT NULL,
    "productSlug" TEXT NOT NULL,
    "amountPaise" INTEGER NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "status" "PurchaseStatus" NOT NULL DEFAULT 'PENDING',
    "paymentLinkId" TEXT,
    "paymentLinkUrl" TEXT,
    "paymentId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "paidAt" TIMESTAMP(3),

    CONSTRAINT "Purchase_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProductAsset" (
    "id" TEXT NOT NULL,
    "productSlug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "storageKey" TEXT NOT NULL,
    "mimeType" TEXT,
    "sizeBytes" BIGINT,
    "type" "AssetType" NOT NULL DEFAULT 'OTHER',
    "isPublished" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProductAsset_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProcessedWebhook" (
    "eventId" TEXT NOT NULL,
    "eventType" TEXT NOT NULL,
    "receivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProcessedWebhook_pkey" PRIMARY KEY ("eventId")
);

-- CreateIndex
CREATE UNIQUE INDEX "Purchase_checkoutKey_key" ON "Purchase"("checkoutKey");

-- CreateIndex
CREATE UNIQUE INDEX "Purchase_referenceId_key" ON "Purchase"("referenceId");

-- CreateIndex
CREATE UNIQUE INDEX "Purchase_paymentLinkId_key" ON "Purchase"("paymentLinkId");

-- CreateIndex
CREATE UNIQUE INDEX "Purchase_paymentId_key" ON "Purchase"("paymentId");

-- CreateIndex
CREATE INDEX "Purchase_status_createdAt_idx" ON "Purchase"("status", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "ProductAsset_storageKey_key" ON "ProductAsset"("storageKey");

-- CreateIndex
CREATE INDEX "ProductAsset_productSlug_isPublished_createdAt_idx" ON "ProductAsset"("productSlug", "isPublished", "createdAt");

