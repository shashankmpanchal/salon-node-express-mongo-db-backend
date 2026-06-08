import { Router } from 'express';
import { block, bookingStatus, bookings, dashboard, seats, timing } from '../controllers/admin.controller.js';
import {
  create as createSeat,
  getOne as getSeat,
  list as listSeats,
  remove as deleteSeat,
  update as updateSeat
} from '../controllers/seat.controller.js';
import {
  create as createService,
  getOne as getService,
  list as listServices,
  remove as deleteService,
  update as updateService
} from '../controllers/service.controller.js';
import { USER_ROLES } from '../constants/roles.js';
import { authenticate } from '../middlewares/auth.js';
import { authorize } from '../middlewares/authorize.js';
import { validate } from '../middlewares/validate.js';
import {
  adminBookingsValidator,
  blockDateValidator,
  updateBookingStatusValidator,
  updateSeatsValidator,
  updateTimingValidator
} from '../validators/admin.validator.js';
import {
  createSeatValidator,
  listSeatsValidator,
  seatIdParamValidator,
  updateSeatValidator
} from '../validators/seat.validator.js';
import {
  createServiceValidator,
  listServicesValidator,
  serviceIdParamValidator,
  updateServiceValidator
} from '../validators/service.validator.js';

const router = Router();

router.use(authenticate, authorize(USER_ROLES.ADMIN));

router.get('/bookings', adminBookingsValidator, validate, bookings);
router.get('/dashboard', dashboard);
router.get('/seats', listSeatsValidator, validate, listSeats);
router.post('/seats', createSeatValidator, validate, createSeat);
router.get('/seats/:id', seatIdParamValidator, validate, getSeat);
router.put('/seats/:id', updateSeatValidator, validate, updateSeat);
router.delete('/seats/:id', seatIdParamValidator, validate, deleteSeat);
router.get('/services', listServicesValidator, validate, listServices);
router.post('/services', createServiceValidator, validate, createService);
router.get('/services/:id', serviceIdParamValidator, validate, getService);
router.put('/services/:id', updateServiceValidator, validate, updateService);
router.delete('/services/:id', serviceIdParamValidator, validate, deleteService);
router.put('/booking-status/:id', updateBookingStatusValidator, validate, bookingStatus);
router.put('/settings/seats', updateSeatsValidator, validate, seats);
router.put('/settings/timing', updateTimingValidator, validate, timing);
router.post('/block-date', blockDateValidator, validate, block);

export default router;
