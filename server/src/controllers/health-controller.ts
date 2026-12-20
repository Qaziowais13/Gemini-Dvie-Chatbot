import type { HealthResponse } from '@gemini-clone/shared';
import type { Request, Response } from 'express';

export function getHealth(_req: Request, res: Response): void {
  const body: HealthResponse = {
    status: 'ok',
    timestamp: new Date().toISOString(),
  };
  res.status(200).json(body);
}
