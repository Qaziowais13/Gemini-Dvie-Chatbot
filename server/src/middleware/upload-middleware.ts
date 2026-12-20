import type { NextFunction, Request, RequestHandler, Response } from 'express';
import multer, { MulterError } from 'multer';
import { AppError } from '../errors/app-error.js';
import { MAX_FILE_BYTES, MAX_FILES_PER_MESSAGE } from '../storage/file-validator.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_BYTES,
    files: MAX_FILES_PER_MESSAGE,
  },
});

function mapMulterError(err: MulterError): AppError {
  if (
    err.code === 'LIMIT_FILE_SIZE' ||
    err.code === 'LIMIT_FILE_COUNT' ||
    (err.code === 'LIMIT_UNEXPECTED_FILE' && err.field === 'files')
  ) {
    return new AppError(
      413,
      'FILE_TOO_LARGE',
      'Upload exceeds allowed size (10 MB) or file count (max 3 files).',
      false,
    );
  }
  return new AppError(400, 'INVALID_FILE', 'Invalid multipart upload payload.', false);
}

export const conditionalUploadMiddleware: RequestHandler = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  if (!req.is('multipart/form-data')) {
    next();
    return;
  }

  upload.array('files', MAX_FILES_PER_MESSAGE)(req, res, (err: unknown) => {
    if (!err) {
      next();
      return;
    }
    if (err instanceof MulterError) {
      next(mapMulterError(err));
      return;
    }
    next(err);
  });
};
