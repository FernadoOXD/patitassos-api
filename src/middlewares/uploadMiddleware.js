import multer from 'multer';
import { AppError } from './errorHandler.js';

const storage = multer.memoryStorage();

const ALLOWED_PHOTO_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_AUDIO_MIMES = new Set([
  'video/mp4',
  'audio/mp4',
  'audio/m4a',
  'audio/aac',
  'audio/mpeg',
]);

function createUploadMiddleware({ maxSizeBytes, isAllowedMime, invalidTypeMessage }) {
  const uploader = multer({
    storage,
    limits: { fileSize: maxSizeBytes },
    fileFilter: (_req, file, cb) => {
      if (!isAllowedMime(file.mimetype)) {
        return cb(new AppError(400, 'INVALID_FILE', invalidTypeMessage));
      }
      return cb(null, true);
    },
  });

  return {
    single(fieldName) {
      const middleware = uploader.single(fieldName);
      return (req, res, next) => {
        middleware(req, res, (err) => {
          if (!err) return next();
          if (err instanceof AppError) return next(err);
          if (err instanceof multer.MulterError) {
            const message =
              err.code === 'LIMIT_FILE_SIZE'
                ? `El archivo excede el tamaño máximo permitido (${Math.round(maxSizeBytes / (1024 * 1024))} MB)`
                : err.message;
            return next(new AppError(400, 'INVALID_FILE', message));
          }
          return next(new AppError(400, 'INVALID_FILE', 'Archivo inválido'));
        });
      };
    },
  };
}

export const uploadPhoto = createUploadMiddleware({
  maxSizeBytes: 5 * 1024 * 1024,
  isAllowedMime: (mimetype) => ALLOWED_PHOTO_MIMES.has(mimetype),
  invalidTypeMessage: 'Formato de imagen no válido. Solo se permiten JPEG, PNG o WEBP',
});

export const uploadAudio = createUploadMiddleware({
  maxSizeBytes: 3 * 1024 * 1024,
  isAllowedMime: (mimetype) =>
    mimetype.startsWith('audio/') || ALLOWED_AUDIO_MIMES.has(mimetype),
  invalidTypeMessage: 'Formato de audio no válido',
});
