import { v2 as cloudinary } from 'cloudinary';

// Configure Cloudinary with environment variables
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

/**
 * Upload an image to Cloudinary
 * @param imageBase64 - Base64 encoded image string
 * @param folder - Optional folder name for organization
 * @return Promise with the upload result
 */
export async function uploadImage(imageBase64: string, folder: string = 'students'): Promise<any> {
  try {
    // Validate input - must be a non-empty string (Cloudinary expects object/buffer for payload)
    if (imageBase64 == null || typeof imageBase64 !== "string") {
      throw new Error("No image data provided");
    }
    const trimmed = imageBase64.trim();
    if (trimmed.length === 0) {
      throw new Error("No image data provided");
    }

    // Remove data URI prefix if present (e.g., "data:image/jpeg;base64,")
    const base64Data = trimmed.includes('base64')
      ? trimmed
      : `data:image/jpeg;base64,${trimmed}`;

    // Check if Cloudinary is properly configured
    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
      throw new Error("Cloudinary environment variables are not properly configured");
    }

    // Upload the image to Cloudinary
    const result = await cloudinary.uploader.upload(base64Data, {
      folder,
      resource_type: 'image',
      transformation: [
        { width: 400, height: 400, crop: 'limit' }, // Resize to reasonable dimensions
        { quality: 'auto:good' } // Optimize quality
      ]
    });

    return {
      url: result.secure_url,
      publicId: result.public_id
    };
  } catch (error) {
    console.error('Error uploading image to Cloudinary:', error);
    
    // Provide more detailed error message
    if (error instanceof Error) {
      throw new Error(`Failed to upload image: ${error.message}`);
    } else {
      throw new Error('Failed to upload image: Unknown error');
    }
  }
}

/**
 * Delete an image from Cloudinary
 * @param publicId - The public ID of the image to delete
 * @return Promise with the deletion result
 */
export async function deleteImage(publicId: string): Promise<any> {
  try {
    return await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error('Error deleting image from Cloudinary:', error);
    throw new Error('Failed to delete image');
  }
}

/**
 * Check if Cloudinary is configured (all required env vars set).
 */
export function isCloudinaryConfigured(): boolean {
  return !!(
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  );
}

/**
 * Upload a file (image or PDF) to Cloudinary from base64 data URI.
 * Used for medical certificate / identity doc uploads.
 */
export async function uploadFile(dataUri: string, folder: string = "uploads"): Promise<{ url: string; publicId: string; resourceType: string }> {
  if (!dataUri) throw new Error("No file data provided");
  if (!isCloudinaryConfigured()) {
    throw new Error("Upload not configured");
  }
  const result = await cloudinary.uploader.upload(dataUri, {
    folder,
    resource_type: "auto",
  });
  return {
    url: result.secure_url,
    publicId: result.public_id,
    resourceType: result.resource_type || "raw",
  };
}

export default cloudinary;
