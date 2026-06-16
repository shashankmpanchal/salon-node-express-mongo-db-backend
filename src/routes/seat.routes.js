import { Router } from 'express';
import {
  create,
  getOne,
  list,
  remove,
  update
} from '../controllers/seat.controller.js';
import { USER_ROLES } from '../constants/roles.js';
import { authenticate } from '../middlewares/auth.js';
import { authorize } from '../middlewares/authorize.js';
import { validate } from '../middlewares/validate.js';
import {
  createSeatValidator,
  listSeatsValidator,
  seatIdParamValidator,
  updateSeatValidator
} from '../validators/seat.validator.js';

const router = Router();

router.use(authenticate, authorize(USER_ROLES.ADMIN));

router.get('/', listSeatsValidator, validate, list);
router.post('/', createSeatValidator, validate, create);
router.get('/:id', seatIdParamValidator, validate, getOne);
router.put('/:id', updateSeatValidator, validate, update);
router.delete('/:id', seatIdParamValidator, validate, remove);

export default router;
