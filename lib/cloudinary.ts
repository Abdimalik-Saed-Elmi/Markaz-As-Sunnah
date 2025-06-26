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
    // Validate input
    if (!imageBase64) {
      throw new Error("No image data provided");
    }
    
    // Remove data URI prefix if present (e.g., "data:image/jpeg;base64,")
    const base64Data = imageBase64.includes('base64')
      ? imageBase64
      : `data:image/jpeg;base64,${imageBase64}`;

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

export default cloudinary;
