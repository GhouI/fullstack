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
