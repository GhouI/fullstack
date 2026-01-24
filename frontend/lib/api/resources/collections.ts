import { apiClient } from '../client';
import type {
  Collection,
  CollectionBook,
  CreateCollectionRequest,
  UpdateCollectionRequest,
  AddBookToCollectionRequest,
  MessageResponse,
} from '../types';

/**
 * Collections API resource
 */
class CollectionsResource {
  /**
   * List current user's collections
   */
  async list(): Promise<Collection[]> {
    return apiClient.get<Collection[]>('/collections');
  }

  /**
   * Get a single collection by UUID (includes books)
   */
  async get(id: string): Promise<Collection> {
    return apiClient.get<Collection>(`/collections/${id}`);
  }

  /**
   * Create a new collection
   */
  async create(data: CreateCollectionRequest): Promise<Collection> {
    return apiClient.post<Collection>('/collections', data);
  }

  /**
   * Update an existing collection
   */
  async update(id: string, data: UpdateCollectionRequest): Promise<Collection> {
    return apiClient.put<Collection>(`/collections/${id}`, data);
  }

  /**
   * Delete a collection (soft delete)
   */
  async delete(id: string): Promise<MessageResponse> {
    return apiClient.delete<MessageResponse>(`/collections/${id}`);
  }

  /**
   * Add a book to a collection
   */
  async addBook(collectionId: string, bookId: number): Promise<CollectionBook> {
    const data: AddBookToCollectionRequest = { bookId };
    return apiClient.post<CollectionBook>(`/collections/${collectionId}/books`, data);
  }

  /**
   * Remove a book from a collection
   */
  async removeBook(collectionId: string, bookId: number): Promise<MessageResponse> {
    return apiClient.delete<MessageResponse>(`/collections/${collectionId}/books/${bookId}`);
  }
}

export const collectionsResource = new CollectionsResource();
export { CollectionsResource };
