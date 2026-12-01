import { AppError } from './errorHandler.js';

export function requireRole(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return next(new AppError(403, 'FORBIDDEN', 'No tienes permisos para realizar esta acción'));
    }
    return next();
  };
}
