/**
 * Category API Service
 * Service for managing categories (CRUD operations)
 */

import { apiClient, ApiResponse } from "./api.client";

export interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  order: number;
  is_active: boolean;
  courses_count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface CreateCategoryData {
  name: string;
  slug?: string;
  description?: string;
  icon?: string;
  order?: number;
  is_active?: boolean;
}

export interface UpdateCategoryData {
  name?: string;
  slug?: string;
  description?: string;
  icon?: string;
  order?: number;
  is_active?: boolean;
}

class CategoryService {
  /**
   * Get all categories (optionally filtered by active status)
   */
  async getCategories(active?: boolean): Promise<ApiResponse<Category[]>> {
    let endpoint = "/categories";
    if (active !== undefined) {
      endpoint = `/categories?active=${active ? 1 : 0}`;
    }
    console.log("[CategoryService] Chargement des catégories:", { endpoint, active });
    const response = await apiClient.get<Category[]>(endpoint);
    console.log("[CategoryService] Réponse reçue:", response);
    return response;
  }

  /**
   * Get a single category by ID
   */
  async getCategory(id: number): Promise<ApiResponse<Category>> {
    return apiClient.get<Category>(`/categories/${id}`);
  }

  /**
   * Create a new category (Admin only)
   */
  async createCategory(data: CreateCategoryData): Promise<ApiResponse<Category>> {
    return apiClient.post<Category>("/categories", data);
  }

  /**
   * Update an existing category (Admin only)
   */
  async updateCategory(id: number, data: UpdateCategoryData): Promise<ApiResponse<Category>> {
    return apiClient.put<Category>(`/categories/${id}`, data);
  }

  /**
   * Delete a category (Admin only)
   */
  async deleteCategory(id: number): Promise<ApiResponse<void>> {
    return apiClient.delete<void>(`/categories/${id}`);
  }
}

export const categoryService = new CategoryService();

