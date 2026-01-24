// ============================================================================
// Books
// ============================================================================

export interface Book {
  id: number;
  title: string;
  author: string;
  isbn: string | null;
  published_year: number | null;
  genre: string | null;
  description: string | null;
  cover_url: string | null;
  rating: number | null;
  ratings_count: number | null;
  bookshelved_count: number | null;
  available: boolean;
  created_at: string | null;
  updated_at: string | null;
}

export interface CreateBookRequest {
  title: string;
  author: string;
  isbn?: string;
  published_year?: number;
  genre?: string;
  description?: string;
  available?: boolean;
}

export interface UpdateBookRequest {
  title?: string;
  author?: string;
  isbn?: string;
  published_year?: number;
  genre?: string;
  description?: string;
  available?: boolean;
}

export interface BookFilters {
  available?: boolean;
  genre?: string;
  author?: string;
}

// ============================================================================
// Authors
// ============================================================================

export interface Author {
  id: string;
  name: string;
  bio: string | null;
  imageUrl: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  deletedAt: string | null;
}

export interface CreateAuthorRequest {
  name: string;
  bio?: string;
  imageUrl?: string;
}

export interface UpdateAuthorRequest {
  name?: string;
  bio?: string;
  imageUrl?: string;
}

// ============================================================================
// Collections
// ============================================================================

export interface CollectionBook {
  collectionId: string;
  bookId: number;
  addedAt: string | null;
  book: Book | null;
}

export interface Collection {
  id: string;
  userId: string;
  name: string;
  description: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  deletedAt: string | null;
  books?: CollectionBook[];
}

export interface CreateCollectionRequest {
  name: string;
  description?: string;
}

export interface UpdateCollectionRequest {
  name?: string;
  description?: string;
}

export interface AddBookToCollectionRequest {
  bookId: number;
}

// ============================================================================
// Reviews
// ============================================================================

export interface Review {
  id: string;
  bookId: number;
  userId: string;
  rating: number;
  reviewText: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  deletedAt: string | null;
}

export interface CreateReviewRequest {
  bookId: number;
  rating: number;
  reviewText?: string;
}

export interface UpdateReviewRequest {
  rating?: number;
  reviewText?: string;
}

export interface ReviewFilters {
  bookId?: number;
}

// ============================================================================
// User Profiles
// ============================================================================

export interface UserProfile {
  id: string;
  userId: string;
  bio: string | null;
  location: string | null;
  website: string | null;
  favoriteGenre: string | null;
  readingGoal: number | null;
  isPublic: boolean | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface CreateProfileRequest {
  bio?: string;
  location?: string;
  website?: string;
  favoriteGenre?: string;
  readingGoal?: number;
  isPublic?: boolean;
}

export interface UpdateProfileRequest {
  bio?: string;
  location?: string;
  website?: string;
  favoriteGenre?: string;
  readingGoal?: number;
  isPublic?: boolean;
}

// ============================================================================
// User Favourites
// ============================================================================

export interface UserFavourite {
  id: string;
  userId: string;
  bookId: number;
  notes: string | null;
  addedAt: string | null;
  book: Book | null;
}

export interface CreateFavouriteRequest {
  bookId: number;
  notes?: string;
}

// ============================================================================
// Stats / Dashboard
// ============================================================================

export interface StatsOverview {
  totalBooks: number;
  availableBooks: number;
  avgRating: number | null;
  totalGenres: number;
  totalAuthors: number;
}

export interface GenreStat {
  genre: string;
  count: number;
  avgRating: number | null;
}

export interface RecentBook {
  id: number;
  title: string;
  author: string;
  cover_url: string | null;
}

export interface TopRatedBook {
  id: number;
  title: string;
  author: string;
  rating: number;
  cover_url: string | null;
}

export interface DashboardStats {
  overview: StatsOverview;
  byGenre: GenreStat[];
  recentBooks: RecentBook[];
  topRated: TopRatedBook[];
}

// ============================================================================
// API Response Types
// ============================================================================

export interface MessageResponse {
  message: string;
}

export interface ErrorResponse {
  error: string;
}
