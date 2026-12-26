import { v2 as cloudinary } from 'cloudinary';
import { AppError, BadRequestError } from '../errors/app.error.js';
import {
  detectImageMimeFromMagicBytes,
  formatMegabytes,
} from '../utils/imageValidator.js';

/**
 * Base contract for image storage strategies (Open/Closed + DIP).
 */
class BaseImageStorageStrategy {
  constructor(maxBytes) {
    this.maxBytes = maxBytes;
  }

  verifyBuffer(file) {
    if (!file || !Buffer.isBuffer(file.buffer)) {
      throw new BadRequestError('Invalid image file upload');
    }

    if (file.size > this.maxBytes) {
      throw new AppError(
        `Image is too large. Maximum allowed size is ${formatMegabytes(this.maxBytes)}.`,
        413,
        'FILE_TOO_LARGE'
      );
    }

    const detectedMime = detectImageMimeFromMagicBytes(file.buffer);
    if (!detectedMime) {
      throw new BadRequestError(
        'Only genuine JPG, PNG, WebP, or GIF image files are allowed. Videos and other file types are rejected.'
      );
    }

    return detectedMime;
  }

  // eslint-disable-next-line no-unused-vars
  async upload(file) {
    throw new Error('upload() must be implemented by subclass');
  }
}

/**
 * Production strategy: streams validated images directly to Cloudinary CDN.
 * Ideal for Render free tier because zero files touch the ephemeral disk.
 */
export class CloudinaryImageStorage extends BaseImageStorageStrategy {
  constructor({ cloudName, apiKey, apiSecret, folder, maxBytes }) {
    super(maxBytes);
    this.folder = folder;
    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
      secure: true,
    });
  }

  get mode() {
    return 'cloudinary';
  }

  async upload(file) {
    this.verifyBuffer(file);

    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: this.folder,
          resource_type: 'image',
          allowed_formats: ['jpg', 'jpeg', 'png', 'webp', 'gif'],
          transformation: [{ width: 1280, crop: 'limit' }, { quality: 'auto:good' }],
        },
        (error, result) => {
          if (error || !result?.secure_url) {
            return reject(
              new AppError('Failed to upload image to cloud storage. Please try again.', 502, 'UPLOAD_FAILED')
            );
          }
          return resolve(result.secure_url);
        }
      );

      stream.end(file.buffer);
    });
  }
}

/**
 * Persistent zero-config fallback: encodes strictly validated images (<= 2 MB)
 * as Data URIs inside the `posts` document so uploads survive Render free-tier restarts
 * while respecting the 2-collection MongoDB constraint.
 */
export class MongoDataUriImageStorage extends BaseImageStorageStrategy {
  get mode() {
    return 'mongodb';
  }

  async upload(file) {
    const detectedMime = this.verifyBuffer(file);
    const base64 = file.buffer.toString('base64');
    return `data:${detectedMime};base64,${base64}`;
  }
}

export const createImageStorageService = (envConfig) => {
  if (envConfig.hasCloudinary) {
    console.log('[STORAGE] Using Cloudinary CDN for image uploads (max 5 MB)');
    return new CloudinaryImageStorage({
      ...envConfig.cloudinary,
      maxBytes: envConfig.maxImageSizeBytes,
    });
  }

  console.log(
    '[STORAGE] Cloudinary env vars not set — using MongoDB Data URI fallback (max 2 MB, JPG/PNG/WebP/GIF only)'
  );
  return new MongoDataUriImageStorage(envConfig.maxImageSizeBytes);
};
