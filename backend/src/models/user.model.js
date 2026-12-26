import mongoose from 'mongoose';

const AVATAR_PALETTE = [
  '#2563EB',
  '#7C3AED',
  '#0D9488',
  '#DB2777',
  '#EA580C',
  '#16A34A',
  '#4F46E5',
  '#0284C7',
];

export const pickAvatarColor = (seed = '') => {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_PALETTE[Math.abs(hash) % AVATAR_PALETTE.length];
};

const userSchema = new mongoose.Schema(
  {
    displayName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 50,
    },
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      minlength: 3,
      maxlength: 30,
      match: /^[a-z0-9_]+$/,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    avatarColor: {
      type: String,
      default: '#2563EB',
    },
  },
  {
    collection: 'users',
    timestamps: true,
    versionKey: false,
  }
);

userSchema.index({ createdAt: -1 });

export const UserModel = mongoose.model('User', userSchema);
