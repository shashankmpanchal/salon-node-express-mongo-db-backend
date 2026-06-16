import { Router } from 'express';
import { block, bookingStatus, bookings, dashboard, seats, timing } from '../controllers/admin.controller.js';
import seatRoutes from './seat.routes.js';
import serviceRoutes from './service.routes.js';
import { USER_ROLES } from '../constants/roles.js';
import { authenticate } from '../middlewares/auth.js';
import { authorize } from '../middlewares/authorize.js';
import { validate } from '../middlewares/validate.js';
import {
  adminBookingsValidator,
  blockDateValidator,
  updateBookingStatusValidator,
  updateSeatsValidator,
  updateTimingValidator,
} from '../validators/admin.validator.js';

const router = Router();

router.use('/seats', seatRoutes);
router.use('/services', serviceRoutes);
router.use(authenticate, authorize(USER_ROLES.ADMIN));

router.get('/bookings', adminBookingsValidator, validate, bookings);
router.get('/dashboard', dashboard);
router.put('/booking-status/:id', updateBookingStatusValidator, validate, bookingStatus);
router.put('/settings/seats', updateSeatsValidator, validate, seats);
router.put('/settings/timing', updateTimingValidator, validate, timing);
router.post('/block-date', blockDateValidator, validate, block);

export default router;
