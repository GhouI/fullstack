import { apiClient } from '../client';
import type {
  Review,
  CreateReviewRequest,
  UpdateReviewRequest,
  ReviewFilters,
  MessageResponse,
} from '../types';

/**
 * Reviews API resource
 */
class ReviewsResource {
  /**
   * List reviews with optional filtering by bookId
   */
  async list(filters?: ReviewFilters): Promise<Review[]> {
    const params = new URLSearchParams();

    if (filters?.bookId !== undefined) {
      params.set('bookId', String(filters.bookId));
    }

    const query = params.toString();
    const path = query ? `/reviews?${query}` : '/reviews';

    return apiClient.get<Review[]>(path);
  }

  /**
   * Get a single review by UUID
   */
  async get(id: string): Promise<Review> {
    return apiClient.get<Review>(`/reviews/${id}`);
  }

  /**
   * Create a new review
   */
  async create(data: CreateReviewRequest): Promise<Review> {
    return apiClient.post<Review>('/reviews', data);
  }

  /**
   * Update an existing review
   */
  async update(id: string, data: UpdateReviewRequest): Promise<Review> {
    return apiClient.put<Review>(`/reviews/${id}`, data);
  }

  /**
   * Delete a review (soft delete)
   */
  async delete(id: string): Promise<MessageResponse> {
    return apiClient.delete<MessageResponse>(`/reviews/${id}`);
  }
}

export const reviewsResource = new ReviewsResource();
export { ReviewsResource };
