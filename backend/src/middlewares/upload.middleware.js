import multer from 'multer';
import { BadRequestError } from '../errors/app.error.js';
import { isAllowedImageFileMeta } from '../utils/imageValidator.js';

/**
 * Memory-buffered single image upload middleware.
 * Rejects videos, SVGs, PDFs, and unexpected extensions before buffering finishes,
 * and caps file size strictly before entering controllers.
 */
export const createImageUploadMiddleware = ({ maxBytes }) => {
  const uploader = multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: maxBytes,
      files: 1,
      fields: 5,
    },
    fileFilter: (_req, file, callback) => {
      if (!isAllowedImageFileMeta(file)) {
        return callback(
          new BadRequestError(
            'Unsupported file format. Only JPG, PNG, WebP, and GIF images are allowed (videos and other files are not permitted).'
          )
        );
      }
      return callback(null, true);
    },
  });

  return uploader.single('image');
};
