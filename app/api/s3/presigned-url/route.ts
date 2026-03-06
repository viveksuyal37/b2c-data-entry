import { requireAuth } from '@/lib/auth/middleware';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { NextRequest, NextResponse } from 'next/server';

// Initialize S3 client
const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

interface PresignedUrlRequest {
  fileName: string;
  fileType: string;
  folder?: string;
}

interface PresignedUrlResponse {
  url: string;
  key: string;
  bucket: string;
  expiresIn: number;
}

export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const { user, response } = await requireAuth(request);
    
    if (response) {
      return response;
    }

    const body: PresignedUrlRequest = await request.json();
    const { fileName, fileType, folder } = body;

    // Validate input
    if (!fileName || !fileType) {
      return NextResponse.json(
        { error: 'fileName and fileType are required' },
        { status: 400 }
      );
    }

    // Validate file type (you can customize this based on your needs)
    const allowedTypes = [
      // Images
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      // Videos
      'video/mp4',
      'video/avi',
      'video/mov',
      'video/wmv',
      'video/flv',
      'video/webm',
      'video/quicktime',
      // Documents
      'application/pdf',
      'text/plain',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];

    if (!allowedTypes.includes(fileType)) {
      return NextResponse.json(
        { error: 'File type not allowed' },
        { status: 400 }
      );
    }

    // Generate unique file key
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 15);
    const fileExtension = fileName.split('.').pop();
    const sanitizedFileName = fileName.replace(/[^a-zA-Z0-9.-]/g, '_');
    
    const key = folder 
      ? `${folder}/${user.id}/${timestamp}_${randomString}_${sanitizedFileName}`
      : `uploads/${user.id}/${timestamp}_${randomString}_${sanitizedFileName}`;

    const bucketName = process.env.AWS_S3_BUCKET_NAME;
    
    if (!bucketName) {
      return NextResponse.json(
        { error: 'S3 bucket not configured' },
        { status: 500 }
      );
    }

    // Create the command for putting an object
    const command = new PutObjectCommand({
      Bucket: bucketName,
      Key: key,
      ContentType: fileType,
      // Add metadata
      Metadata: {
        'uploaded-by': user.id,
        'original-name': fileName,
        'upload-timestamp': timestamp.toString(),
      },
    });

    // Generate presigned URL (expires in 1 hour)
    const expiresIn = 3600; // 1 hour in seconds
    const presignedUrl = await getSignedUrl(s3Client, command, { expiresIn });

    const responseData: PresignedUrlResponse = {
      url: presignedUrl,
      key,
      bucket: bucketName,
      expiresIn,
    };

    return NextResponse.json(responseData, { status: 200 });

  } catch (error) {
    console.error('Error generating presigned URL:', error);
    return NextResponse.json(
      { error: 'Failed to generate presigned URL' },
      { status: 500 }
    );
  }
}


