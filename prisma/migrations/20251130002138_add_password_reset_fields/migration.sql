-- AlterTable
ALTER TABLE "members" ADD COLUMN     "resetToken" TEXT,
ADD COLUMN     "resetTokenExpiry" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "members_resetToken_idx" ON "members"("resetToken");
