import {
  createAdoptionRequest,
  listAdoptions,
  updateAdoptionStatus,
} from '../services/adoption.service.js';

export async function create(req, res, next) {
  try {
    const adoption = await createAdoptionRequest(req.body, req.user.id);
    return res.status(201).json(adoption);
  } catch (err) {
    return next(err);
  }
}

export async function list(req, res, next) {
  try {
    const adoptions = await listAdoptions(req.user);
    return res.status(200).json(adoptions);
  } catch (err) {
    return next(err);
  }
}

export async function updateStatus(req, res, next) {
  try {
    const adoption = await updateAdoptionStatus(req.params.id, req.body, req.user.id);
    return res.status(200).json(adoption);
  } catch (err) {
    return next(err);
  }
}
