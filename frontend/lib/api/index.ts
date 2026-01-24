// Main API SDK entry point

import {
  booksResource,
  authorsResource,
  collectionsResource,
  reviewsResource,
  profilesResource,
  favouritesResource,
  statsResource,
} from './resources';

/**
 * Unified API object for all resources
 *
 * @example
 * ```typescript
 * import { api } from '@/lib/api';
 *
 * // List books
 * const books = await api.books.list({ genre: 'Fiction' });
 *
 * // Create a book
 * const newBook = await api.books.create({ title: 'My Book', author: 'Me' });
 *
 * // Get dashboard stats
 * const stats = await api.stats.get();
 * ```
 */
export const api = {
  books: booksResource,
  authors: authorsResource,
  collections: collectionsResource,
  reviews: reviewsResource,
  profiles: profilesResource,
  favourites: favouritesResource,
  stats: statsResource,
};

// Re-export everything for granular imports
export * from './errors';
export * from './types';
export { apiClient, ApiClient } from './client';
export * from './resources';
