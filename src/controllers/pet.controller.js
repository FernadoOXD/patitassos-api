import { createPet, listPets } from '../services/pet.service.js';
import { listPetsQuerySchema } from '../validators/pet.validator.js';

export async function create(req, res, next) {
  try {
    const pet = await createPet({
      data: req.body,
      file: req.file,
      user: req.user,
    });
    return res.status(201).json(pet);
  } catch (err) {
    return next(err);
  }
}

export async function list(req, res, next) {
  try {
    const query = listPetsQuerySchema.parse(req.query);
    const pets = await listPets({
      status: query.status,
      mine: query.mine,
      userId: req.user.id,
    });
    return res.status(200).json(pets);
  } catch (err) {
    return next(err);
  }
}
