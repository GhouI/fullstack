import { apiClient } from '../client';
import type {
  Book,
  CreateBookRequest,
  UpdateBookRequest,
  BookFilters,
  MessageResponse,
} from '../types';

/**
 * Books API resource
 */
class BooksResource {
  /**
   * List all books with optional filters
   */
  async list(filters?: BookFilters): Promise<Book[]> {
    const params = new URLSearchParams();

    if (filters?.available !== undefined) {
      params.set('available', String(filters.available));
    }
    if (filters?.genre) {
      params.set('genre', filters.genre);
    }
    if (filters?.author) {
      params.set('author', filters.author);
    }

    const query = params.toString();
    const path = query ? `/books?${query}` : '/books';

    return apiClient.get<Book[]>(path);
  }

  /**
   * Get a single book by ID
   */
  async get(id: number): Promise<Book> {
    return apiClient.get<Book>(`/books/${id}`);
  }

  /**
   * Create a new book
   */
  async create(data: CreateBookRequest): Promise<Book> {
    return apiClient.post<Book>('/books', data);
  }

  /**
   * Update an existing book
   */
  async update(id: number, data: UpdateBookRequest): Promise<Book> {
    return apiClient.put<Book>(`/books/${id}`, data);
  }

  /**
   * Delete a book
   */
  async delete(id: number): Promise<MessageResponse> {
    return apiClient.delete<MessageResponse>(`/books/${id}`);
  }
}

export const booksResource = new BooksResource();
export { BooksResource };
