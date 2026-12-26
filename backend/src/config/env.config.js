import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  MONGODB_URI: z.string().min(1, 'MONGODB_URI is required'),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  JWT_EXPIRES_IN: z.string().min(1).default('7d'),
  CLIENT_URL: z.string().default('http://localhost:5173'),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(15 * 60 * 1000),
  RATE_LIMIT_MAX_REQUESTS: z.coerce.number().int().positive().default(150),
  AUTH_RATE_LIMIT_MAX_REQUESTS: z.coerce.number().int().positive().default(25),
});

class EnvConfig {
  constructor(rawEnv) {
    const parsed = envSchema.safeParse(rawEnv);

    if (!parsed.success) {
      const details = parsed.error.issues
        .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
        .join('; ');
      throw new Error(`Invalid environment configuration — ${details}`);
    }

    this.values = Object.freeze(parsed.data);
  }

  get nodeEnv() {
    return this.values.NODE_ENV;
  }

  get isProduction() {
    return this.values.NODE_ENV === 'production';
  }

  get port() {
    return this.values.PORT;
  }

  get mongoUri() {
    return this.values.MONGODB_URI;
  }

  get jwtSecret() {
    return this.values.JWT_SECRET;
  }

  get jwtExpiresIn() {
    return this.values.JWT_EXPIRES_IN;
  }

  get allowedOrigins() {
    return this.values.CLIENT_URL.split(',')
      .map((origin) => origin.trim())
      .filter(Boolean);
  }

  get rateLimitWindowMs() {
    return this.values.RATE_LIMIT_WINDOW_MS;
  }

  get rateLimitMaxRequests() {
    return this.values.RATE_LIMIT_MAX_REQUESTS;
  }

  get authRateLimitMaxRequests() {
    return this.values.AUTH_RATE_LIMIT_MAX_REQUESTS;
  }
}

export const envConfig = new EnvConfig(process.env);
