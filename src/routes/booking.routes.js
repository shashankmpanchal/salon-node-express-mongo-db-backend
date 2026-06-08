import { Router } from 'express';
import { cancel, create, myBookings, slotsByDate, weeklySlots } from '../controllers/booking.controller.js';
import { authenticate } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import {
  cancelBookingValidator,
  createBookingValidator,
  myBookingsValidator,
  slotsByDateValidator,
  weeklySlotsValidator
} from '../validators/booking.validator.js';

const router = Router();

router.use(authenticate);

router.get('/weekly-slots', weeklySlotsValidator, validate, weeklySlots);
router.get('/slots', slotsByDateValidator, validate, slotsByDate);
router.post('/create', createBookingValidator, validate, create);
router.put('/:id/cancel', cancelBookingValidator, validate, cancel);
router.get('/my-bookings', myBookingsValidator, validate, myBookings);

export default router;
