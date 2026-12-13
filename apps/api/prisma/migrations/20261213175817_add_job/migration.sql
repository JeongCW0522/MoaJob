-- CreateEnum
CREATE TYPE "SelectionStage" AS ENUM ('document', 'assignment', 'first', 'second', 'final');

-- CreateEnum
CREATE TYPE "StageResult" AS ENUM ('Pending', 'Pass', 'Fail', 'None');

-- CreateTable
CREATE TABLE "Job" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "url" TEXT NOT NULL,
    "company" TEXT NOT NULL,
    "position" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "employmentType" TEXT,
    "dueDate" DATE,
    "appliedDate" DATE,
    "isClosed" BOOLEAN NOT NULL DEFAULT false,
    "retrospect" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Job_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "JobStage" (
    "jobId" INTEGER NOT NULL,
    "stage" "SelectionStage" NOT NULL,
    "result" "StageResult" NOT NULL,

    CONSTRAINT "JobStage_pkey" PRIMARY KEY ("jobId","stage")
);

-- CreateIndex
CREATE UNIQUE INDEX "Job_userId_url_key" ON "Job"("userId", "url");

-- AddForeignKey
ALTER TABLE "Job" ADD CONSTRAINT "Job_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "JobStage" ADD CONSTRAINT "JobStage_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "Job"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Supabase 의 Data API 로 테이블을 읽지 못하게 한다. 앱은 Prisma 로만 접근한다.
ALTER TABLE "Job" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "JobStage" ENABLE ROW LEVEL SECURITY;
