/**
 * Library Service
 * Higher-level operations that combine SDK calls
 * 
 * SDK (low-level):  api.books.list(), api.books.create()
 * Service (high-level): libraryService.searchBooks(), libraryService.getBookWithStats()
 */

import { api } from '@/lib/api';
import type { Book, CreateBookRequest, UpdateBookRequest, DashboardStats } from '@/lib/api';

// ============================================================================
// Types
// ============================================================================

export interface BookWithStats extends Book {
  isTopRated: boolean;
  isRecent: boolean;
}

export interface LibraryOverview {
  stats: DashboardStats;
  books: Book[];
}

// ============================================================================
// Book Operations
// ============================================================================

/**
 * Get all books with optional search/filter
 */
export async function getBooks(options?: {
  genre?: string;
  author?: string;
  available?: boolean;
}) {
  return api.books.list(options);
}

/**
 * Search books by title or author (client-side filter)
 */
export async function searchBooks(query: string): Promise<Book[]> {
  const books = await api.books.list();
  const lower = query.toLowerCase();
  
  return books.filter(book => 
    book.title.toLowerCase().includes(lower) ||
    book.author.toLowerCase().includes(lower)
  );
}

/**
 * Get a single book by ID
 */
export async function getBook(id: number): Promise<Book> {
  return api.books.get(id);
}

/**
 * Create a new book
 */
export async function createBook(data: CreateBookRequest): Promise<Book> {
  const book = await api.books.create(data);
  // Refresh stats after creating
  await api.stats.refresh().catch(() => {}); // Ignore refresh errors
  return book;
}

/**
 * Update a book
 */
export async function updateBook(id: number, data: UpdateBookRequest): Promise<Book> {
  return api.books.update(id, data);
}

/**
 * Delete a book
 */
export async function deleteBook(id: number): Promise<void> {
  await api.books.delete(id);
  // Refresh stats after deleting
  await api.stats.refresh().catch(() => {});
}

/**
 * Bulk delete multiple books
 */
export async function deleteBooks(ids: number[]): Promise<void> {
  await Promise.all(ids.map(id => api.books.delete(id)));
  await api.stats.refresh().catch(() => {});
}

// ============================================================================
// Dashboard Operations
// ============================================================================

/**
 * Get dashboard stats
 */
export async function getStats(): Promise<DashboardStats> {
  return api.stats.get();
}

/**
 * Get full library overview (stats + books)
 */
export async function getLibraryOverview(): Promise<LibraryOverview> {
  const [stats, books] = await Promise.all([
    api.stats.get(),
    api.books.list(),
  ]);
  
  return { stats, books };
}

/**
 * Get books grouped by genre
 */
export async function getBooksByGenre(): Promise<Record<string, Book[]>> {
  const books = await api.books.list();
  
  return books.reduce((acc, book) => {
    const genre = book.genre || 'Unknown';
    if (!acc[genre]) acc[genre] = [];
    acc[genre].push(book);
    return acc;
  }, {} as Record<string, Book[]>);
}

/**
 * Get unique genres from all books
 */
export async function getGenres(): Promise<string[]> {
  const books = await api.books.list();
  const genres = new Set(books.map(b => b.genre).filter(Boolean) as string[]);
  return Array.from(genres).sort();
}

// ============================================================================
// Export as service object
// ============================================================================

export const libraryService = {
  // Books
  getBooks,
  searchBooks,
  getBook,
  createBook,
  updateBook,
  deleteBook,
  deleteBooks,
  
  // Stats/Dashboard
  getStats,
  getLibraryOverview,
  getBooksByGenre,
  getGenres,
};

export default libraryService;
