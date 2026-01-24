import { apiClient } from '../client';
import type {
  Author,
  CreateAuthorRequest,
  UpdateAuthorRequest,
  MessageResponse,
} from '../types';

/**
 * Authors API resource
 */
class AuthorsResource {
  /**
   * List all authors
   */
  async list(): Promise<Author[]> {
    return apiClient.get<Author[]>('/authors');
  }

  /**
   * Get a single author by UUID
   */
  async get(id: string): Promise<Author> {
    return apiClient.get<Author>(`/authors/${id}`);
  }

  /**
   * Create a new author
   */
  async create(data: CreateAuthorRequest): Promise<Author> {
    return apiClient.post<Author>('/authors', data);
  }

  /**
   * Update an existing author
   */
  async update(id: string, data: UpdateAuthorRequest): Promise<Author> {
    return apiClient.put<Author>(`/authors/${id}`, data);
  }

  /**
   * Delete an author (soft delete)
   */
  async delete(id: string): Promise<MessageResponse> {
    return apiClient.delete<MessageResponse>(`/authors/${id}`);
  }
}

export const authorsResource = new AuthorsResource();
export { AuthorsResource };
