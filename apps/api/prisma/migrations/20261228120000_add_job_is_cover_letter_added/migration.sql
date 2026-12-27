-- AlterTable
ALTER TABLE "Job" ADD COLUMN     "isCoverLetterAdded" BOOLEAN NOT NULL DEFAULT false;

-- 이미 문항을 쓴 공고는 추가한 것으로 옮긴다.
UPDATE "Job" SET "isCoverLetterAdded" = true
WHERE id IN (SELECT "jobId" FROM "CoverLetter");
