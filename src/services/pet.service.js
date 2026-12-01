import { prisma } from '../config/prisma.js';
import { AppError } from '../middlewares/errorHandler.js';
import { uploadBufferToCloudinary } from './storage.service.js';

function formatPet(pet) {
  return {
    id: pet.id,
    name: pet.name,
    species: pet.species,
    breed: pet.breed,
    ageMonths: pet.ageMonths,
    description: pet.description,
    photoUrl: pet.photoUrl,
    status: pet.status,
    ownerId: pet.ownerId,
    ownerName: pet.owner.fullName,
  };
}

export async function createPet({ data, file, user }) {
  if (!file) {
    throw new AppError(400, 'PHOTO_REQUIRED', 'La fotografía de la mascota es obligatoria');
  }

  if (data.status === 'DISPONIBLE_ADOPCION' && user.role !== 'VETERINARIO_REFUGIO') {
    throw new AppError(
      403,
      'FORBIDDEN',
      'Solo un veterinario o refugio puede publicar mascotas en adopción'
    );
  }

  const photoUrl = await uploadBufferToCloudinary(file.buffer, 'patitassos/pets', 'image');

  const pet = await prisma.pet.create({
    data: {
      name: data.name,
      species: data.species,
      breed: data.breed,
      ageMonths: data.ageMonths,
      description: data.description,
      status: data.status,
      photoUrl,
      ownerId: user.id,
    },
    include: {
      owner: {
        select: { fullName: true },
      },
    },
  });

  return formatPet(pet);
}

export async function listPets({ status, mine, userId }) {
  const where = {};

  if (status) {
    where.status = status;
  }

  if (mine === 'true') {
    where.ownerId = userId;
  }

  const pets = await prisma.pet.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: {
      owner: {
        select: { fullName: true },
      },
    },
  });

  return pets.map(formatPet);
}
