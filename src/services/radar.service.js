import { prisma } from '../config/prisma.js';
import { AppError } from '../middlewares/errorHandler.js';
import { sendBroadcastPushExceptUser, sendPushToUser } from './notification.service.js';
import { uploadBufferToCloudinary } from './storage.service.js';

export async function createLostAlert(
  { petId, latitude, longitude, lastSeenReference },
  reporterId
) {
  const pet = await prisma.pet.findUnique({ where: { id: petId } });

  if (!pet) {
    throw new AppError(404, 'PET_NOT_FOUND', 'Mascota no encontrada');
  }

  if (pet.ownerId !== reporterId) {
    throw new AppError(403, 'FORBIDDEN', 'Solo el dueño puede reportar el extravío de esta mascota');
  }

  const activeAlert = await prisma.lostAlert.findFirst({
    where: { petId, status: 'ACTIVA' },
  });

  if (pet.status === 'EXTRAVIADA' || activeAlert) {
    throw new AppError(
      400,
      'ALERT_ALREADY_ACTIVE',
      'Esta mascota ya tiene una alerta de extravío activa'
    );
  }

  const alert = await prisma.$transaction(async (tx) => {
    const created = await tx.lostAlert.create({
      data: {
        petId,
        reporterId,
        latitude,
        longitude,
        lastSeenReference,
        status: 'ACTIVA',
      },
    });

    await tx.pet.update({
      where: { id: petId },
      data: { status: 'EXTRAVIADA' },
    });

    return created;
  });

  await sendBroadcastPushExceptUser(reporterId, {
    title: '¡Mascota extraviada cerca!',
    body: `${pet.name} se extravió en ${lastSeenReference}`,
    eventType: 'NEW_LOST_ALERT',
    targetRoute: 'lost_alert_detail',
    resourceId: alert.id,
  });

  return alert;
}

export async function listLostAlerts(status = 'ACTIVA') {
  const alerts = await prisma.lostAlert.findMany({
    where: { status },
    orderBy: { createdAt: 'desc' },
    include: {
      pet: {
        select: {
          id: true,
          name: true,
          species: true,
          breed: true,
          photoUrl: true,
          ownerId: true,
        },
      },
      reporter: {
        select: {
          id: true,
          fullName: true,
          phone: true,
        },
      },
      _count: {
        select: { sightings: true },
      },
    },
  });

  return alerts.map(({ _count, ...alert }) => ({
    ...alert,
    sightingsCount: _count.sightings,
  }));
}

export async function createSighting(alertId, { latitude, longitude, notes }, file, observerId) {
  const alert = await prisma.lostAlert.findUnique({
    where: { id: alertId },
    include: { pet: true },
  });

  if (!alert) {
    throw new AppError(404, 'ALERT_NOT_FOUND', 'Alerta de extravío no encontrada');
  }

  if (alert.status !== 'ACTIVA') {
    throw new AppError(400, 'ALERT_NOT_ACTIVE', 'La alerta de extravío ya no está activa');
  }

  if (!file) {
    throw new AppError(400, 'PHOTO_REQUIRED', 'La fotografía de evidencia es obligatoria');
  }

  const photoUrl = await uploadBufferToCloudinary(file.buffer, 'patitassos/sightings', 'image');

  const sighting = await prisma.sighting.create({
    data: {
      alertId,
      observerId,
      latitude,
      longitude,
      photoUrl,
      notes,
    },
  });

  await sendPushToUser(alert.pet.ownerId, {
    title: '¡Nuevo avistamiento reportado!',
    body: `Alguien reportó haber visto a ${alert.pet.name}`,
    eventType: 'NEW_SIGHTING',
    targetRoute: 'lost_alert_detail',
    resourceId: alert.id,
  });

  return sighting;
}

export async function listSightings(alertId) {
  const alert = await prisma.lostAlert.findUnique({ where: { id: alertId } });

  if (!alert) {
    throw new AppError(404, 'ALERT_NOT_FOUND', 'Alerta de extravío no encontrada');
  }

  return prisma.sighting.findMany({
    where: { alertId },
    orderBy: { createdAt: 'desc' },
    include: {
      observer: {
        select: {
          id: true,
          fullName: true,
        },
      },
    },
  });
}

export async function resolveLostAlert(alertId, userId) {
  const alert = await prisma.lostAlert.findUnique({
    where: { id: alertId },
    include: { pet: true },
  });

  if (!alert) {
    throw new AppError(404, 'ALERT_NOT_FOUND', 'Alerta de extravío no encontrada');
  }

  if (alert.reporterId !== userId && alert.pet.ownerId !== userId) {
    throw new AppError(403, 'FORBIDDEN', 'Solo el propietario puede cerrar esta alerta');
  }

  if (alert.status === 'RESUELTA') {
    throw new AppError(400, 'ALREADY_RESOLVED', 'La alerta ya fue resuelta');
  }

  return prisma.$transaction(async (tx) => {
    const resolved = await tx.lostAlert.update({
      where: { id: alertId },
      data: {
        status: 'RESUELTA',
        resolvedAt: new Date(),
      },
    });

    await tx.pet.update({
      where: { id: alert.petId },
      data: { status: 'CON_DUENO' },
    });

    return resolved;
  });
}
