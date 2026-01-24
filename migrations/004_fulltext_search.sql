-- ============================================
-- FULL-TEXT SEARCH ON BOOKS
-- Uses PostgreSQL tsvector + GIN index
-- Much faster than LIKE '%term%' queries
-- ============================================

-- Add search vector column to books
ALTER TABLE "books" 
ADD COLUMN IF NOT EXISTS "searchVector" TSVECTOR;

-- Populate search vector with existing data
UPDATE "books" SET "searchVector" = 
    to_tsvector('english', 
        COALESCE(title, '') || ' ' || 
        COALESCE(author, '') || ' ' || 
        COALESCE(genre, '') || ' ' ||
        COALESCE(description, '')
    );

-- Create GIN index for fast full-text search
CREATE INDEX IF NOT EXISTS "idx_books_search" 
ON "books" USING GIN("searchVector");

-- Create trigger to auto-update search vector on INSERT/UPDATE
CREATE OR REPLACE FUNCTION books_search_trigger()
RETURNS TRIGGER AS $$
BEGIN
    NEW."searchVector" := to_tsvector('english',
        COALESCE(NEW.title, '') || ' ' || 
        COALESCE(NEW.author, '') || ' ' || 
        COALESCE(NEW.genre, '') || ' ' ||
        COALESCE(NEW.description, '')
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS books_search_update ON "books";
CREATE TRIGGER books_search_update
    BEFORE INSERT OR UPDATE ON "books"
    FOR EACH ROW
    EXECUTE FUNCTION books_search_trigger();

-- ============================================
-- USAGE EXAMPLES:
--
-- Basic search:
--   SELECT * FROM books 
--   WHERE "searchVector" @@ to_tsquery('english', 'harry & potter');
--
-- Ranked search:
--   SELECT *, ts_rank("searchVector", query) AS rank
--   FROM books, to_tsquery('english', 'fantasy') query
--   WHERE "searchVector" @@ query
--   ORDER BY rank DESC;
--
-- Search with prefix matching:
--   SELECT * FROM books 
--   WHERE "searchVector" @@ to_tsquery('english', 'fant:*');
--
-- ============================================
