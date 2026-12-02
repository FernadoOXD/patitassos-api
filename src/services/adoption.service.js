import { prisma } from '../config/prisma.js';
import { AppError } from '../middlewares/errorHandler.js';
import { sendPushToUser } from './notification.service.js';

export async function createAdoptionRequest({ petId, housingType, motivation }, applicantId) {
  const pet = await prisma.pet.findUnique({ where: { id: petId } });

  if (!pet) {
    throw new AppError(404, 'PET_NOT_FOUND', 'Mascota no encontrada');
  }

  if (pet.status !== 'DISPONIBLE_ADOPCION') {
    throw new AppError(400, 'PET_NOT_AVAILABLE', 'La mascota no está disponible para adopción');
  }

  const existingRequest = await prisma.adoptionRequest.findFirst({
    where: {
      petId,
      applicantId,
      status: 'PENDIENTE',
    },
  });

  if (existingRequest) {
    throw new AppError(
      400,
      'DUPLICATE_REQUEST',
      'Ya tienes una solicitud pendiente para esta mascota'
    );
  }

  const adoption = await prisma.adoptionRequest.create({
    data: {
      petId,
      applicantId,
      housingType,
      motivation,
      status: 'PENDIENTE',
    },
  });

  await sendPushToUser(pet.ownerId, {
    title: 'Nueva solicitud de adopción',
    body: `Alguien quiere adoptar a ${pet.name}`,
    eventType: 'ADOPTION_REQUEST_RECEIVED',
    targetRoute: 'adoptions_list',
    resourceId: adoption.id,
  });

  return adoption;
}

export async function listAdoptions(user) {
  const where =
    user.role === 'VETERINARIO_REFUGIO'
      ? { pet: { ownerId: user.id } }
      : { applicantId: user.id };

  return prisma.adoptionRequest.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      pet: {
        select: {
          id: true,
          name: true,
          species: true,
          breed: true,
          photoUrl: true,
          status: true,
        },
      },
      applicant: {
        select: {
          id: true,
          fullName: true,
          email: true,
          phone: true,
        },
      },
    },
  });
}

export async function updateAdoptionStatus(adoptionId, { status, reviewerNotes }, reviewerId) {
  const adoption = await prisma.adoptionRequest.findUnique({
    where: { id: adoptionId },
    include: { pet: true },
  });

  if (!adoption) {
    throw new AppError(404, 'ADOPTION_NOT_FOUND', 'Solicitud de adopción no encontrada');
  }

  if (adoption.pet.ownerId !== reviewerId) {
    throw new AppError(403, 'FORBIDDEN', 'No eres responsable de esta mascota');
  }

  if (adoption.status !== 'PENDIENTE') {
    throw new AppError(400, 'ALREADY_PROCESSED', 'Esta solicitud ya fue dictaminada');
  }

  let updatedAdoption;

  if (status === 'APROBADA') {
    updatedAdoption = await prisma.$transaction(async (tx) => {
      const approved = await tx.adoptionRequest.update({
        where: { id: adoptionId },
        data: {
          status: 'APROBADA',
          reviewerNotes,
        },
      });

      await tx.adoptionRequest.updateMany({
        where: {
          petId: adoption.petId,
          id: { not: adoptionId },
          status: 'PENDIENTE',
        },
        data: {
          status: 'RECHAZADA',
          reviewerNotes: 'La mascota fue asignada a otro adoptante',
        },
      });

      await tx.pet.update({
        where: { id: adoption.petId },
        data: {
          status: 'CON_DUENO',
          ownerId: adoption.applicantId,
        },
      });

      return approved;
    });
  } else {
    updatedAdoption = await prisma.adoptionRequest.update({
      where: { id: adoptionId },
      data: {
        status: 'RECHAZADA',
        reviewerNotes,
      },
    });
  }

  await sendPushToUser(adoption.applicantId, {
    title: 'Actualización de tu adopción',
    body: `Tu solicitud para ${adoption.pet.name} fue ${status.toLowerCase()}`,
    eventType: 'ADOPTION_STATUS_UPDATED',
    targetRoute: 'adoptions_list',
    resourceId: adoption.id,
  });

  return updatedAdoption;
}
