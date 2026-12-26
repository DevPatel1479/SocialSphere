import path from 'path';

export const ALLOWED_IMAGE_MIME_TYPES = Object.freeze([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

export const ALLOWED_IMAGE_EXTENSIONS = Object.freeze([
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.gif',
]);

/**
 * Inspects file header magic bytes to confirm the binary content is genuinely
 * a JPEG, PNG, GIF, or WebP image (blocks renamed videos, SVGs, PDFs, executables).
 */
export const detectImageMimeFromMagicBytes = (buffer) => {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) {
    return null;
  }

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return 'image/png';
  }

  // GIF: GIF87a or GIF89a
  const gifHeader = buffer.subarray(0, 6).toString('ascii');
  if (gifHeader === 'GIF87a' || gifHeader === 'GIF89a') {
    return 'image/gif';
  }

  // WebP: RIFF....WEBP
  const riff = buffer.subarray(0, 4).toString('ascii');
  const webp = buffer.subarray(8, 12).toString('ascii');
  if (riff === 'RIFF' && webp === 'WEBP') {
    return 'image/webp';
  }

  return null;
};

export const isAllowedImageFileMeta = (file) => {
  const mimeOk = ALLOWED_IMAGE_MIME_TYPES.includes(file.mimetype);
  const ext = path.extname(file.originalname || '').toLowerCase();
  const extOk = ext ? ALLOWED_IMAGE_EXTENSIONS.includes(ext) : true;
  return mimeOk && extOk;
};

export const formatMegabytes = (bytes) => `${(bytes / (1024 * 1024)).toFixed(0)} MB`;
