import { apiClient } from '../client';
import type {
  UserProfile,
  CreateProfileRequest,
  UpdateProfileRequest,
  MessageResponse,
} from '../types';

/**
 * User Profiles API resource
 */
class ProfilesResource {
  /**
   * Get current user's profile
   */
  async getMe(): Promise<UserProfile> {
    return apiClient.get<UserProfile>('/profiles/me');
  }

  /**
   * Create a profile for current user
   */
  async create(data: CreateProfileRequest): Promise<UserProfile> {
    return apiClient.post<UserProfile>('/profiles', data);
  }

  /**
   * Update current user's profile
   */
  async updateMe(data: UpdateProfileRequest): Promise<UserProfile> {
    return apiClient.put<UserProfile>('/profiles/me', data);
  }

  /**
   * Delete current user's profile
   */
  async deleteMe(): Promise<MessageResponse> {
    return apiClient.delete<MessageResponse>('/profiles/me');
  }
}

export const profilesResource = new ProfilesResource();
export { ProfilesResource };
