import { Router } from 'express';
import {
  list as listServices,
  listAll as listAllServices,
  create as createService,
  getOne as getService,
  update as updateService,
  remove as deleteService
} from '../controllers/service.controller.js';
import { USER_ROLES } from '../constants/roles.js';
import { authenticate } from '../middlewares/auth.js';
import { authorize } from '../middlewares/authorize.js';
import { validate } from '../middlewares/validate.js';
import {
  listServicesValidator,
  createServiceValidator,
  serviceIdParamValidator,
  updateServiceValidator
} from '../validators/service.validator.js';

const router = Router();

router.use(authenticate, authorize([USER_ROLES.ADMIN, USER_ROLES.CUSTOMER]));

router.get('/', listServicesValidator, validate, listServices);
router.get('/all', listAllServices);
router.post('/', createServiceValidator, validate, createService);
router.get('/:id', serviceIdParamValidator, validate, getService);
router.put('/:id', updateServiceValidator, validate, updateService);
router.delete(
  '/:id',
  serviceIdParamValidator,
  validate,
  deleteService,
);

export default router;
