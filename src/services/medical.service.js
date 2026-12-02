import { prisma } from '../config/prisma.js';
import { AppError } from '../middlewares/errorHandler.js';
import { sendPushToUser } from './notification.service.js';
import { uploadBufferToCloudinary } from './storage.service.js';

function formatMedicalRecord(record) {
  return {
    id: record.id,
    petId: record.petId,
    vetId: record.vetId,
    vetName: record.vet.fullName,
    recordType: record.recordType,
    title: record.title,
    diagnosis: record.diagnosis,
    voiceNoteUrl: record.voiceNoteUrl,
    voiceDurationSec: record.voiceDurationSec,
    nextDoseDate: record.nextDoseDate,
    createdAt: record.createdAt,
  };
}

export async function createMedicalRecord({ data, file, vetId }) {
  const pet = await prisma.pet.findUnique({ where: { id: data.petId } });
  if (!pet) {
    throw new AppError(404, 'PET_NOT_FOUND', 'Mascota no encontrada');
  }

  let voiceNoteUrl = null;
  if (file) {
    voiceNoteUrl = await uploadBufferToCloudinary(file.buffer, 'patitassos/audio', 'auto');
  }

  const record = await prisma.medicalRecord.create({
    data: {
      petId: data.petId,
      vetId,
      recordType: data.recordType,
      title: data.title,
      diagnosis: data.diagnosis,
      voiceNoteUrl,
      voiceDurationSec: data.voiceDurationSec ?? null,
      nextDoseDate: data.nextDoseDate ? new Date(data.nextDoseDate) : null,
    },
    include: {
      vet: {
        select: { fullName: true },
      },
    },
  });

  await sendPushToUser(pet.ownerId, {
    title: 'Cartilla médica actualizada',
    body: `Se registró ${data.title} para ${pet.name}`,
    eventType: 'NEW_MEDICAL_RECORD',
    targetRoute: 'medical_card',
    resourceId: data.petId,
  });

  return formatMedicalRecord(record);
}

export async function listMedicalRecordsByPet(petId) {
  const pet = await prisma.pet.findUnique({ where: { id: petId } });
  if (!pet) {
    throw new AppError(404, 'PET_NOT_FOUND', 'Mascota no encontrada');
  }

  const records = await prisma.medicalRecord.findMany({
    where: { petId },
    orderBy: { createdAt: 'desc' },
    include: {
      vet: {
        select: { fullName: true },
      },
    },
  });

  return records.map(formatMedicalRecord);
}
