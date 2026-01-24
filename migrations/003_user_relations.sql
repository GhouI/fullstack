-- ============================================
-- USER RELATIONSHIPS DEMO
-- Shows: One-to-One, One-to-Many relationships
-- ============================================

-- ONE-TO-ONE: User Profile
-- Each user has exactly ONE profile (extended user info)
CREATE TABLE IF NOT EXISTS "userProfile" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "userId" TEXT NOT NULL UNIQUE REFERENCES "user"("id") ON DELETE CASCADE,
    "bio" TEXT,
    "location" VARCHAR(100),
    "website" VARCHAR(255),
    "favoriteGenre" VARCHAR(50),
    "readingGoal" INTEGER DEFAULT 12,  -- books per year
    "isPublic" BOOLEAN DEFAULT true,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ONE-TO-MANY: User Favourites
-- Each user can have MANY favourite books
-- Each favourite belongs to ONE user
CREATE TABLE IF NOT EXISTS "userfavourites" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "userId" TEXT NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
    "bookId" INTEGER NOT NULL REFERENCES "books"("id") ON DELETE CASCADE,
    "notes" TEXT,  -- why they favorited it
    "addedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE("userId", "bookId")  -- can't favorite same book twice
);

-- Indexes
CREATE INDEX IF NOT EXISTS "idx_userProfile_userId" ON "userProfile"("userId");
CREATE INDEX IF NOT EXISTS "idx_userfavourites_userId" ON "userfavourites"("userId");
CREATE INDEX IF NOT EXISTS "idx_userfavourites_bookId" ON "userfavourites"("bookId");

-- Trigger for userProfile updated_at
DROP TRIGGER IF EXISTS set_userProfile_timestamp ON "userProfile";
CREATE TRIGGER set_userProfile_timestamp BEFORE UPDATE ON "userProfile"
    FOR EACH ROW EXECUTE FUNCTION update_timestamp();

-- ============================================
-- RELATIONSHIP SUMMARY:
-- 
-- ONE-TO-ONE:
--   user (1) ←→ (1) userProfile
--   Enforced by: UNIQUE constraint on userId
--
-- ONE-TO-MANY:
--   user (1) ←→ (N) userfavourites
--   One user can have many favourites
--
-- MANY-TO-MANY (existing):
--   collection (N) ←→ (N) books (via collectionBook)
--
-- ============================================
