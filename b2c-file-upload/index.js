import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import cors from "cors"; // Import cors package
import express from "express";

// Initialize Express app
const app = express();

// Enable CORS for all routes (you can customize this later if needed)
app.use(cors()); // This will enable CORS for all requests

// Initialize S3 client
const s3Client = new S3Client({
  region: "ap-south-1",
  credentials: {
    accessKeyId: "accessKeyId",
    secretAccessKey: "secretAccessKey",
  },
});

// Middleware to parse JSON requests
app.use(express.json());

// Token verification function
function verifyAccessToken(token) {
  try {
    // const decoded = jwt.verify(
    //   token,
    //   "your-super-secret-jwt-key-change-in-production;"
    // ); // Your JWT secret
    // if (decoded.type !== "access") {
    //   return null;
    // }
    // return decoded;
    return true;
  } catch (error) {
    console.error("Access token verification failed:", error);
    return null;
  }
}

// Middleware to check Authorization header and verify token
function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"]; // Access Authorization header

  // Check if the Authorization header is missing or doesn't have 'Bearer ' prefix
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      error: "Authorization header missing or invalid format",
    });
  }

  // Extract the token (remove 'Bearer ' prefix)
  const token = authHeader.substring(7); // Extract token from the header
  const decoded = verifyAccessToken(token); // Verify token using the function
  if (!decoded) {
    return res.status(401).json({
      success: false,
      error: "Invalid or expired access token",
    });
  }

  // Attach decoded user data to the request object
  req.user = decoded;
  next(); // Proceed to the next middleware or route handler
}

// Use the authenticateToken middleware in your route
app.post("/generate-presigned-url", async (req, res) => {
  try {
    const { fileName, fileType, folder } = req.body;

    // const user = req.user;

    // Validate input
    if (!fileName || !fileType) {
      return res
        .status(400)
        .json({ error: "fileName and fileType are required" });
    }

    // Validate file type
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/gif",
      "image/webp",
      "video/mp4",
      "video/avi",
      "video/mov",
      "video/wmv",
      "video/flv",
      "video/webm",
      "video/quicktime",
      "application/pdf",
      "text/plain",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    if (!allowedTypes.includes(fileType)) {
      return res.status(400).json({ error: "File type not allowed" });
    }

    // Generate unique file key
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 15);
    const fileExtension = fileName.split(".").pop();
    const sanitizedFileName = fileName.replace(/[^a-zA-Z0-9.-]/g, "_");

    const key = folder
      ? `${folder}/${timestamp}_${randomString}_${sanitizedFileName}`
      : `uploads/${timestamp}_${randomString}_${sanitizedFileName}`;

    const bucketName = process.env.AWS_S3_BUCKET_NAME || "homelead-b2c";

    if (!bucketName) {
      return res.status(500).json({ error: "S3 bucket not configured" });
    }

    // Create the command for putting an object
    const command = new PutObjectCommand({
      Bucket: bucketName,
      Key: key,
      ContentType: fileType,
      // Add metadata
      Metadata: {
        // "uploaded-by": user.id,
        "original-name": fileName,
        "upload-timestamp": timestamp.toString(),
      },
    });

    // Generate presigned URL (expires in 1 hour)
    const expiresIn = 3600; // 1 hour in seconds
    const presignedUrl = await getSignedUrl(s3Client, command, { expiresIn });

    const responseData = {
      url: presignedUrl,
      key,
      expiresIn,
    };

    return res.status(200).json(responseData);
  } catch (error) {
    console.error("Error generating presigned URL:", error);
    return res.status(500).json({ error: "Failed to generate presigned URL" });
  }
});

// Start the Express server
const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
