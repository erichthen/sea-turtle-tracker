-- CreateExtension
CREATE EXTENSION IF NOT EXISTS "postgis";

-- CreateTable
CREATE TABLE "turtles" (
    "id" BIGSERIAL NOT NULL,
    "tag_id" TEXT NOT NULL,
    "ccl_cm" DOUBLE PRECISION,
    "ms_id" INTEGER,

    CONSTRAINT "turtles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fixes" (
    "id" BIGSERIAL NOT NULL,
    "turtle_id" BIGINT NOT NULL,
    "lc" TEXT NOT NULL,
    "location" geography(Point, 4326) NOT NULL,
    "recorded_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "fixes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "turtles_tag_id_key" ON "turtles"("tag_id");

-- CreateIndex
CREATE INDEX "fixes_turtle_id_idx" ON "fixes"("turtle_id");

-- AddForeignKey
ALTER TABLE "fixes" ADD CONSTRAINT "fixes_turtle_id_fkey" FOREIGN KEY ("turtle_id") REFERENCES "turtles"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
