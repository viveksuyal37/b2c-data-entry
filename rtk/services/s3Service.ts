import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

// Types for S3 service
export interface GeneratePresignedUrlRequest {
  fileName: string;
  fileType: string;
  folder?: string;
}

export interface PresignedUrlResponse {
  url: string;
  key: string;
  bucket: string;
  expiresIn: number;
}

export interface FileUploadResult {
  success: boolean;
  key?: string;
  error?: string;
}

export interface GetFileUrlRequest {
  key: string;
}

export interface FileUrlResponse {
  url: string;
  key: string;
  bucket: string;
}

// Utility function to upload file using presigned URL
export const uploadFileToS3 = async (
  file: File,
  presignedUrl: string
): Promise<FileUploadResult> => {
  try {
    const response = await fetch(presignedUrl, {
      method: 'PUT',
      body: file,
      headers: {
        'Content-Type': file.type,
      },
    });

    if (response.ok) {
      return {
        success: true,
        key: new URL(presignedUrl).pathname.substring(1), // Extract key from URL
      };
    } else {
      return {
        success: false,
        error: `Upload failed with status: ${response.status}`,
      };
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Upload failed',
    };
  }
};

// Complete file upload workflow
export const uploadFile = async (
  file: File,
  generatePresignedUrl: (request: GeneratePresignedUrlRequest) => Promise<{ data: PresignedUrlResponse }>,
  folder?: string
): Promise<FileUploadResult> => {
  try {
    // Step 1: Generate presigned URL
    const { data: presignedData } = await generatePresignedUrl({
      fileName: file.name,
      fileType: file.type,
      folder,
    });

    // Step 2: Upload file to S3
    const uploadResult = await uploadFileToS3(file, presignedData.url);

    if (uploadResult.success) {
      return {
        success: true,
        key: presignedData.key,
      };
    } else {
      return uploadResult;
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Upload process failed',
    };
  }
};


export const s3baseApi = createApi({
  reducerPath: 's3baseApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'http://localhost:3000'
  }),
  endpoints: (build) => ({
    generatePresignedUrl: build.mutation<PresignedUrlResponse, GeneratePresignedUrlRequest>({
      query: (body) => ({
        url: '/generate-presigned-url',
        method: 'POST',
        body,
      }),
    }),
  }),
});


export const {
  useGeneratePresignedUrlMutation,
} = s3baseApi;

