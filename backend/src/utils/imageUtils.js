/**
 * Utility functions for image handling
 */

/**
 * Get the full image URL for a product
 * @param {string} image - Image filename or URL
 * @param {Object} req - Express request object
 * @returns {string|null} Full image URL or null
 */
export function getImageUrl(image, req) {
  if (!image) return null;
  
  // If it's already a full URL (external), return as is
  if (image.startsWith('http')) {
    return image;
  }
  
  // For uploaded files, return the static URL
  return `${req.protocol}://${req.get('host')}/uploads/${image}`;
}

/**
 * Extract filename from image path
 * @param {string} imagePath - Full image path or URL
 * @returns {string} Just the filename
 */
export function getImageFilename(imagePath) {
  if (!imagePath) return null;
  return imagePath.split('/').pop();
}
