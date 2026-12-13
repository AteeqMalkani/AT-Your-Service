-- CreateEnum
CREATE TYPE "ProviderReviewDecision" AS ENUM ('APPROVED', 'REJECTED', 'RESUBMIT_REQUESTED');

-- AlterTable
ALTER TABLE "ProviderProfile" ADD COLUMN     "reviewedAt" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "ProviderReview" (
    "id" TEXT NOT NULL,
    "providerProfileId" TEXT NOT NULL,
    "providerUserId" TEXT NOT NULL,
    "providerName" TEXT NOT NULL,
    "decision" "ProviderReviewDecision" NOT NULL,
    "reason" TEXT,
    "reviewedById" TEXT NOT NULL,
    "reviewedByName" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProviderReview_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ProviderReview_providerProfileId_idx" ON "ProviderReview"("providerProfileId");

-- CreateIndex
CREATE INDEX "ProviderReview_providerUserId_idx" ON "ProviderReview"("providerUserId");
