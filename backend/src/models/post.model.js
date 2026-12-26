import mongoose from 'mongoose';

/**
 * Embedded subdocuments keep the database strictly limited to two collections:
 * `users` and `posts` (per assignment specification).
 */
const likeEntrySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    username: {
      type: String,
      required: true,
      trim: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const commentEntrySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    username: {
      type: String,
      required: true,
      trim: true,
    },
    displayName: {
      type: String,
      required: true,
      trim: true,
    },
    avatarColor: {
      type: String,
      default: '#2563EB',
    },
    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const postSchema = new mongoose.Schema(
  {
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    authorUsername: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    authorDisplayName: {
      type: String,
      required: true,
      trim: true,
    },
    authorAvatarColor: {
      type: String,
      default: '#2563EB',
    },
    text: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: '',
    },
    imageUrl: {
      type: String,
      trim: true,
      maxlength: 4000000,
      default: '',
    },
    likes: {
      type: [likeEntrySchema],
      default: [],
    },
    likesCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    comments: {
      type: [commentEntrySchema],
      default: [],
    },
    commentsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    collection: 'posts',
    timestamps: true,
    versionKey: false,
  }
);

// Compound indexes optimize paginated feed sorting and filtering
postSchema.index({ createdAt: -1, _id: -1 });
postSchema.index({ likesCount: -1, createdAt: -1, _id: -1 });
postSchema.index({ commentsCount: -1, createdAt: -1, _id: -1 });
postSchema.index({ authorUsername: 1, createdAt: -1 });

export const PostModel = mongoose.model('Post', postSchema);
