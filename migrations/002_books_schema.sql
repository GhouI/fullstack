-- Trigger function for auto-updating timestamps
CREATE OR REPLACE FUNCTION update_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW."updatedAt" = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Authors table (normalized)
CREATE TABLE IF NOT EXISTS "author" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "name" VARCHAR(150) NOT NULL,
    "bio" TEXT,
    "imageUrl" TEXT,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "deletedAt" TIMESTAMPTZ
);

-- Collections (user's bookshelves)
CREATE TABLE IF NOT EXISTS "collection" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "userId" TEXT NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
    "name" VARCHAR(100) NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "deletedAt" TIMESTAMPTZ,
    UNIQUE("userId", "name")
);

-- Reviews (user reviews on books)
CREATE TABLE IF NOT EXISTS "review" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "bookId" INTEGER NOT NULL REFERENCES "books"("id") ON DELETE CASCADE,
    "userId" TEXT NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
    "rating" SMALLINT NOT NULL CHECK ("rating" BETWEEN 1 AND 5),
    "reviewText" TEXT,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "deletedAt" TIMESTAMPTZ,
    UNIQUE("bookId", "userId")
);

-- Junction table: collection <-> books (many-to-many)
CREATE TABLE IF NOT EXISTS "collectionBook" (
    "collectionId" UUID REFERENCES "collection"("id") ON DELETE CASCADE,
    "bookId" INTEGER REFERENCES "books"("id") ON DELETE CASCADE,
    "addedAt" TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY ("collectionId", "bookId")
);

-- Indexes for query performance
CREATE INDEX IF NOT EXISTS "idx_author_name" ON "author"("name");
CREATE INDEX IF NOT EXISTS "idx_collection_userId" ON "collection"("userId");
CREATE INDEX IF NOT EXISTS "idx_review_bookId" ON "review"("bookId");
CREATE INDEX IF NOT EXISTS "idx_review_userId" ON "review"("userId");

-- Triggers for auto-updating timestamps
DROP TRIGGER IF EXISTS set_author_timestamp ON "author";
CREATE TRIGGER set_author_timestamp BEFORE UPDATE ON "author"
    FOR EACH ROW EXECUTE FUNCTION update_timestamp();

DROP TRIGGER IF EXISTS set_collection_timestamp ON "collection";
CREATE TRIGGER set_collection_timestamp BEFORE UPDATE ON "collection"
    FOR EACH ROW EXECUTE FUNCTION update_timestamp();

DROP TRIGGER IF EXISTS set_review_timestamp ON "review";
CREATE TRIGGER set_review_timestamp BEFORE UPDATE ON "review"
    FOR EACH ROW EXECUTE FUNCTION update_timestamp();

-- Materialized view for dashboard stats (pre-computed aggregations)
DROP MATERIALIZED VIEW IF EXISTS "libraryStats";
CREATE MATERIALIZED VIEW "libraryStats" AS
SELECT 
    COUNT(*) AS "totalBooks",
    COUNT(*) FILTER (WHERE available = true) AS "availableBooks",
    ROUND(AVG(rating)::numeric, 2) AS "avgRating",
    COUNT(DISTINCT author) AS "totalAuthors"
FROM "books";

-- To refresh stats: REFRESH MATERIALIZED VIEW "libraryStats";
