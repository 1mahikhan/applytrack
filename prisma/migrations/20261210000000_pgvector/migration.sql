-- Neon ships pgvector, it only has to be turned on once per database
CREATE EXTENSION IF NOT EXISTS vector;

-- AlterTable
ALTER TABLE "Job" ADD COLUMN "embedding" vector(768);

-- AlterTable
ALTER TABLE "Resume" ADD COLUMN "embedding" vector(768);
