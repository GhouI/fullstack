import { apiClient } from '../client';
import type {
  UserFavourite,
  CreateFavouriteRequest,
  MessageResponse,
} from '../types';

/**
 * User Favourites API resource
 */
class FavouritesResource {
  /**
   * List current user's favourites
   */
  async list(): Promise<UserFavourite[]> {
    return apiClient.get<UserFavourite[]>('/favourites');
  }

  /**
   * Get a single favourite by UUID
   */
  async get(id: string): Promise<UserFavourite> {
    return apiClient.get<UserFavourite>(`/favourites/${id}`);
  }

  /**
   * Add a book to favourites
   */
  async create(data: CreateFavouriteRequest): Promise<UserFavourite> {
    return apiClient.post<UserFavourite>('/favourites', data);
  }

  /**
   * Remove a book from favourites
   */
  async delete(id: string): Promise<MessageResponse> {
    return apiClient.delete<MessageResponse>(`/favourites/${id}`);
  }
}

export const favouritesResource = new FavouritesResource();
export { FavouritesResource };
