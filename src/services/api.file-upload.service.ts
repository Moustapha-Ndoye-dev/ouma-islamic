/**
 * File Upload API Service
 * Service for uploading and managing files (images, videos)
 */

import axios from "axios";
import { API_CONFIG, STORAGE_KEYS } from "@/config/constants";
import { ApiResponse } from "./api.client";

export interface UploadedFile {
  url: string;
  path: string;
  size: number;
  mime_type: string;
  original_name: string;
}

export type FileType = "image" | "video";

class FileUploadService {
  private getAuthHeaders() {
    const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    return {
      Authorization: `Bearer ${token}`,
      "Content-Type": "multipart/form-data",
    };
  }

  /**
   * Upload an image file
   */
  async uploadImage(file: File, folder?: string): Promise<ApiResponse<UploadedFile>> {
    const formData = new FormData();
    formData.append("file", file);
    if (folder) {
      formData.append("folder", folder);
    }

    const response = await axios.post<ApiResponse<UploadedFile>>(
      `${API_CONFIG.BASE_URL}/upload/image`,
      formData,
      {
        headers: this.getAuthHeaders(),
        timeout: API_CONFIG.TIMEOUT,
      }
    );

    return response.data;
  }

  /**
   * Upload a video file
   */
  async uploadVideo(file: File, folder?: string): Promise<ApiResponse<UploadedFile>> {
    const formData = new FormData();
    formData.append("file", file);
    if (folder) {
      formData.append("folder", folder);
    }

    const response = await axios.post<ApiResponse<UploadedFile>>(
      `${API_CONFIG.BASE_URL}/upload/video`,
      formData,
      {
        headers: this.getAuthHeaders(),
        timeout: API_CONFIG.TIMEOUT * 5, // Videos can be large, increase timeout
      }
    );

    return response.data;
  }

  /**
   * Delete a file
   */
  async deleteFile(filePath: string): Promise<ApiResponse<void>> {
    const encodedPath = encodeURIComponent(filePath);
    const response = await axios.delete<ApiResponse<void>>(
      `${API_CONFIG.BASE_URL}/upload/${encodedPath}`,
      {
        headers: this.getAuthHeaders(),
      }
    );

    return response.data;
  }

  /**
   * Upload a file based on its type
   */
  async uploadFile(file: File, type: FileType, folder?: string): Promise<ApiResponse<UploadedFile>> {
    switch (type) {
      case "image":
        return this.uploadImage(file, folder);
      case "video":
        return this.uploadVideo(file, folder);
      default:
        throw new Error(`Unsupported file type: ${type}`);
    }
  }
}

export const fileUploadService = new FileUploadService();

