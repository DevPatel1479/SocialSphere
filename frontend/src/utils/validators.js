export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
export const ALLOWED_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];
export const DEFAULT_MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB fallback (5 MB with Cloudinary)

export const formatFileSize = (bytes = 0) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

/**
 * Lightweight client-side validation for instant UX feedback.
 * The backend Multer + magic-byte checks remain the authoritative security boundary.
 */
export const validateImageFile = (file, maxBytes = DEFAULT_MAX_IMAGE_BYTES) => {
  if (!file) return null;

  if (file.type?.startsWith('video/')) {
    return 'Videos are not allowed. Please upload a JPG, PNG, WebP, or GIF image.';
  }

  const lowerName = (file.name || '').toLowerCase();
  const hasAllowedExt = ALLOWED_IMAGE_EXTENSIONS.some((ext) => lowerName.endsWith(ext));

  if (!ALLOWED_IMAGE_TYPES.includes(file.type) || !hasAllowedExt) {
    return 'Unsupported file format. Only JPG, PNG, WebP, and GIF images are allowed.';
  }

  if (file.size > maxBytes) {
    const limitMb = Math.round(maxBytes / (1024 * 1024));
    return `Image is too large (${formatFileSize(file.size)}). Maximum allowed size is ${limitMb} MB.`;
  }

  return null;
};

export const mapFieldErrors = (errors = []) => {
  const map = {};
  if (!Array.isArray(errors)) return map;
  for (const item of errors) {
    if (item?.field && item?.message && !map[item.field]) {
      map[item.field] = item.message;
    }
  }
  return map;
};
