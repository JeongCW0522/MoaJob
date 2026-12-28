-- AlterTable
ALTER TABLE "Job" ALTER COLUMN "isCoverLetterAdded" SET DEFAULT true;

-- 마감되지 않은 기존 공고도 목록에 넣는다. 직접 뺀 공고와 추가한 적 없는 공고는 구분할 수 없어 함께 들어간다.
UPDATE "Job" SET "isCoverLetterAdded" = true
WHERE NOT "isClosed";
