-- AlterTable
ALTER TABLE "Completion" ADD COLUMN "sharedAt" DATETIME;
ALTER TABLE "Completion" ADD COLUMN "hiddenAt" DATETIME;

-- CreateTable
CREATE TABLE "FilmReaction" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" BIGINT NOT NULL,
    "postId" TEXT NOT NULL,
    "choice" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "FilmReaction_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "FilmReport" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" BIGINT NOT NULL,
    "postId" TEXT NOT NULL,
    "block" BOOLEAN NOT NULL DEFAULT false,
    "resolved" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "FilmReport_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "Completion_sharedAt_idx" ON "Completion"("sharedAt");
CREATE UNIQUE INDEX "FilmReaction_userId_postId_key" ON "FilmReaction"("userId", "postId");
CREATE INDEX "FilmReaction_postId_idx" ON "FilmReaction"("postId");
CREATE UNIQUE INDEX "FilmReport_userId_postId_key" ON "FilmReport"("userId", "postId");
CREATE INDEX "FilmReport_postId_idx" ON "FilmReport"("postId");
