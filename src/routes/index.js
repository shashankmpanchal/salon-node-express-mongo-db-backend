import { Router } from 'express';
import adminRoutes from './admin.routes.js';
import authRoutes from './auth.routes.js';
import bookingRoutes from './booking.routes.js';
import healthRoutes from './health.routes.js';
import seatRoutes from './seat.routes.js';
import serviceRoutes from './service.routes.js';

const router = Router();

router.use('/', healthRoutes);
router.use('/auth', authRoutes);
router.use('/bookings', bookingRoutes);
router.use('/admin', adminRoutes);
router.use('/seats', seatRoutes);
router.use('/services', serviceRoutes);

router.use('/v1', healthRoutes);
router.use('/v1/auth', authRoutes);
router.use('/v1/bookings', bookingRoutes);
router.use('/v1/admin', adminRoutes);
router.use('/v1/seats', seatRoutes);
router.use('/v1/services', serviceRoutes);

export default router;
