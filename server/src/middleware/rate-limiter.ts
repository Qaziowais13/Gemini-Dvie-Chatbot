import type { ApiErrorPayload } from '@gemini-clone/shared';
import type { Request, RequestHandler, Response } from 'express';
import rateLimit from 'express-rate-limit';

export const DEFAULT_RATE_LIMIT_WINDOW_MS = 60_000;
export const DEFAULT_GENERAL_RATE_LIMIT_MAX = 120;
export const DEFAULT_CHAT_RATE_LIMIT_MAX = 15;

export interface RateLimitConfig {
  readonly windowMs?: number;
  readonly generalMax?: number;
  readonly chatMax?: number;
  readonly enabled?: boolean;
}

const RATE_LIMITED_PAYLOAD: ApiErrorPayload = {
  error: {
    code: 'RATE_LIMITED',
    message: 'Too many requests. Please wait a moment and try again.',
    retryable: true,
  },
};

const passThrough: RequestHandler = (_req, _res, next) => {
  next();
};

function rateLimitHandler(_req: Request, res: Response): void {
  res.status(429).json(RATE_LIMITED_PAYLOAD);
}

export function createGeneralRateLimiter(config: RateLimitConfig = {}): RequestHandler {
  if (config.enabled === false) {
    return passThrough;
  }
  return rateLimit({
    windowMs: config.windowMs ?? DEFAULT_RATE_LIMIT_WINDOW_MS,
    limit: config.generalMax ?? DEFAULT_GENERAL_RATE_LIMIT_MAX,
    standardHeaders: true,
    legacyHeaders: false,
    skip: (req) => req.method === 'GET' && req.path === '/health',
    handler: rateLimitHandler,
  });
}

export function createChatRateLimiter(config: RateLimitConfig = {}): RequestHandler {
  if (config.enabled === false) {
    return passThrough;
  }
  return rateLimit({
    windowMs: config.windowMs ?? DEFAULT_RATE_LIMIT_WINDOW_MS,
    limit: config.chatMax ?? DEFAULT_CHAT_RATE_LIMIT_MAX,
    standardHeaders: true,
    legacyHeaders: false,
    handler: rateLimitHandler,
  });
}
