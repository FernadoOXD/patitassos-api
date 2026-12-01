import crypto from 'node:crypto';

export function sendContactMessage(_req, res, next) {
  try {
    return res.status(201).json({
      ticketId: crypto.randomUUID(),
      status: 'ENVIADO',
    });
  } catch (err) {
    return next(err);
  }
}
