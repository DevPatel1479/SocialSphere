import { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

const safeHttpUrl = z
  .string()
  .trim()
  .max(2048, 'Image URL is too long')
  .refine(
    (value) => {
      if (!value) return true;
      try {
        const parsed = new URL(value);
        return parsed.protocol === 'https:' || parsed.protocol === 'http:';
      } catch {
        return false;
      }
    },
    { message: 'Image URL must start with http:// or https://' }
  );

export const postIdParamsSchema = {
  params: z.object({
    postId: z.string().regex(objectIdRegex, 'Invalid post ID format'),
  }),
};

export const createPostSchema = {
  body: z
    .object({
      text: z.string().trim().max(2000, 'Post text cannot exceed 2000 characters').optional().default(''),
      imageUrl: safeHttpUrl.optional().default(''),
    })
    .refine(
      (data) => data.text.length > 0 || data.imageUrl.length > 0,
      {
        message: 'Please provide post text, an image URL, or both',
        path: ['text'],
      }
    ),
};

export const feedQuerySchema = {
  query: z.object({
    page: z.coerce.number().int().min(1, 'Page must be at least 1').default(1),
    limit: z.coerce.number().int().min(1).max(50, 'Limit cannot exceed 50').default(10),
    sort: z.enum(['latest', 'most_liked', 'most_commented']).default('latest'),
    filter: z.enum(['all', 'images', 'mine']).default('all'),
    search: z.string().trim().max(100, 'Search query is too long').optional().default(''),
    author: z.string().trim().toLowerCase().max(30).optional().default(''),
  }),
};

export const addCommentSchema = {
  params: postIdParamsSchema.params,
  body: z.object({
    text: z
      .string({ required_error: 'Comment text is required' })
      .trim()
      .min(1, 'Comment cannot be empty')
      .max(500, 'Comment cannot exceed 500 characters'),
  }),
};
