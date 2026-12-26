import { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

export const postIdParamsSchema = {
  params: z.object({
    postId: z.string().regex(objectIdRegex, 'Invalid post ID format'),
  }),
};

// "Text OR image file OR both" is verified in PostService after Multer parses req.file
export const createPostSchema = {
  body: z.object({
    text: z
      .string()
      .trim()
      .max(2000, 'Post text cannot exceed 2000 characters')
      .optional()
      .default(''),
  }),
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
