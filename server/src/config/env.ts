import dotenv from 'dotenv';
import { z } from 'zod';
import { authError } from '../errors/app-error.js';

const optionalTrimmedKey = z.preprocess(
  (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
  z.string().trim().min(1).optional(),
);

const serverEnvSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(8000),
  CLIENT_ORIGIN: z.string().url().default('http://localhost:5173'),
  GEMINI_API_KEY: optionalTrimmedKey,
  DB_PATH: z.string().trim().min(1).default('./data/gemini-clone.sqlite'),
  UPLOADS_DIR: z.string().trim().min(1).default('./uploads'),
  UPSTREAM_TIMEOUT_MS: z.coerce.number().int().positive().default(30000),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(60000),
  RATE_LIMIT_GENERAL_MAX: z.coerce.number().int().positive().default(120),
  RATE_LIMIT_CHAT_MAX: z.coerce.number().int().positive().default(15),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function loadEnv(source: NodeJS.ProcessEnv = process.env): ServerEnv {
  return serverEnvSchema.parse(source);
}

export function loadRuntimeEnv(): ServerEnv {
  dotenv.config();
  return loadEnv(process.env);
}

export function requireGeminiApiKey(env: ServerEnv): string {
  if (!env.GEMINI_API_KEY) {
    throw authError('AI provider authentication is not configured.');
  }
  return env.GEMINI_API_KEY;
}
