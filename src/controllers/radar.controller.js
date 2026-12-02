import {
  createLostAlert,
  createSighting,
  listLostAlerts,
  listSightings,
  resolveLostAlert,
} from '../services/radar.service.js';
import { listLostAlertsQuerySchema } from '../validators/radar.validator.js';

export async function createAlert(req, res, next) {
  try {
    const alert = await createLostAlert(req.body, req.user.id);
    return res.status(201).json(alert);
  } catch (err) {
    return next(err);
  }
}

export async function listAlerts(req, res, next) {
  try {
    const { status } = listLostAlertsQuerySchema.parse(req.query);
    const alerts = await listLostAlerts(status);
    return res.status(200).json(alerts);
  } catch (err) {
    return next(err);
  }
}

export async function addSighting(req, res, next) {
  try {
    const sighting = await createSighting(req.params.id, req.body, req.file, req.user.id);
    return res.status(201).json(sighting);
  } catch (err) {
    return next(err);
  }
}

export async function getSightings(req, res, next) {
  try {
    const sightings = await listSightings(req.params.id);
    return res.status(200).json(sightings);
  } catch (err) {
    return next(err);
  }
}

export async function resolveAlert(req, res, next) {
  try {
    const alert = await resolveLostAlert(req.params.id, req.user.id);
    return res.status(200).json(alert);
  } catch (err) {
    return next(err);
  }
}
