import { prisma } from '../config/prisma.js';

export async function registerDevice(req, res, next) {
  try {
    const { fcmToken } = req.body;

    await prisma.deviceToken.upsert({
      where: { fcmToken },
      update: { userId: req.user.id },
      create: { fcmToken, userId: req.user.id },
    });

    return res.status(201).json({ registered: true });
  } catch (err) {
    return next(err);
  }
}

export async function unregisterDevice(req, res, next) {
  try {
    await prisma.deviceToken.deleteMany({
      where: {
        fcmToken: req.params.token,
        userId: req.user.id,
      },
    });

    return res.status(200).json({ unregistered: true });
  } catch (err) {
    return next(err);
  }
}
