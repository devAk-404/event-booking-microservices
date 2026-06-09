/*
  Warnings:

  - You are about to drop the `EventActivityLog` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "EventActivityLog" DROP CONSTRAINT "EventActivityLog_eventId_fkey";

-- DropTable
DROP TABLE "EventActivityLog";
