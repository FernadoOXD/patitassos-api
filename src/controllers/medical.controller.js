import { createMedicalRecord, listMedicalRecordsByPet } from '../services/medical.service.js';

export async function create(req, res, next) {
  try {
    const record = await createMedicalRecord({
      data: req.body,
      file: req.file,
      vetId: req.user.id,
    });
    return res.status(201).json(record);
  } catch (err) {
    return next(err);
  }
}

export async function listByPet(req, res, next) {
  try {
    const records = await listMedicalRecordsByPet(req.params.petId);
    return res.status(200).json(records);
  } catch (err) {
    return next(err);
  }
}
