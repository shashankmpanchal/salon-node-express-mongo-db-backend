/**
 * @swagger
 * tags:
 *   - name: Auth
 *   - name: Bookings
 *   - name: Admin
 *   - name: Health
 *
 * components:
 *   schemas:
 *     ApiSuccess:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: true
 *         message:
 *           type: string
 *         data:
 *           type: object
 *     ApiError:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         message:
 *           type: string
 *         errors:
 *           type: array
 *           items:
 *             type: object
 *     RegisterInput:
 *       type: object
 *       required: [name, email, phone, password]
 *       properties:
 *         name:
 *           type: string
 *           example: John Doe
 *         email:
 *           type: string
 *           example: john@example.com
 *         phone:
 *           type: string
 *           example: "+919999999999"
 *         password:
 *           type: string
 *           example: Password@123
 *     LoginInput:
 *       type: object
 *       required: [email, password]
 *       properties:
 *         email:
 *           type: string
 *           example: john@example.com
 *         password:
 *           type: string
 *           example: Password@123
 *     BookingInput:
 *       type: object
 *       required: [bookingDate, slotTime]
 *       properties:
 *         bookingDate:
 *           type: string
 *           example: "2026-06-01"
 *         slotTime:
 *           type: string
 *           example: "09:00 AM"
 *     Seat:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           example: "665f1a2b3c4d5e6f7a8b9c0d"
 *         seatId:
 *           type: integer
 *           example: 1
 *         seatName:
 *           type: string
 *           example: Emma
 *         status:
 *           type: string
 *           enum: [active, deactive]
 *           example: active
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *     CreateSeatInput:
 *       type: object
 *       required: [seatId, seatName]
 *       properties:
 *         seatId:
 *           type: integer
 *           example: 1
 *         seatName:
 *           type: string
 *           example: Emma
 *         status:
 *           type: string
 *           enum: [active, deactive]
 *           example: active
 *     UpdateSeatInput:
 *       type: object
 *       properties:
 *         seatId:
 *           type: integer
 *           example: 2
 *         seatName:
 *           type: string
 *           example: James
 *         status:
 *           type: string
 *           enum: [active, deactive]
 *           example: deactive
 *     SalonService:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           example: "665f1a2b3c4d5e6f7a8b9c0d"
 *         serviceId:
 *           type: integer
 *           example: 1
 *         name:
 *           type: string
 *           example: Haircut
 *         duration:
 *           type: integer
 *           example: 60
 *           description: Duration in minutes
 *         status:
 *           type: string
 *           enum: [active, deactive]
 *           example: active
 *         pricing:
 *           type: number
 *           example: 500
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *     CreateServiceInput:
 *       type: object
 *       required: [serviceId, name, duration, pricing]
 *       properties:
 *         serviceId:
 *           type: integer
 *           example: 1
 *         name:
 *           type: string
 *           example: Haircut
 *         duration:
 *           type: integer
 *           example: 60
 *         pricing:
 *           type: number
 *           example: 500
 *         status:
 *           type: string
 *           enum: [active, deactive]
 *           example: active
 *     UpdateServiceInput:
 *       type: object
 *       properties:
 *         serviceId:
 *           type: integer
 *           example: 2
 *         name:
 *           type: string
 *           example: Beard Trim
 *         duration:
 *           type: integer
 *           example: 30
 *         pricing:
 *           type: number
 *           example: 300
 *         status:
 *           type: string
 *           enum: [active, deactive]
 *           example: deactive
 *
 * /health:
 *   get:
 *     tags: [Health]
 *     summary: Health check
 *     responses:
 *       200:
 *         description: Service health status
 *
 * /auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Register a customer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RegisterInput'
 *     responses:
 *       201:
 *         description: User registered
 *
 * /auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Login user
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginInput'
 *     responses:
 *       200:
 *         description: Login successful
 *
 * /auth/logout:
 *   post:
 *     tags: [Auth]
 *     summary: Logout user
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Logout successful
 *
 * /auth/forgot-password:
 *   post:
 *     tags: [Auth]
 *     summary: Generate password reset token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email:
 *                 type: string
 *     responses:
 *       200:
 *         description: Reset token generated
 *
 * /auth/reset-password:
 *   post:
 *     tags: [Auth]
 *     summary: Reset password
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [token, password]
 *             properties:
 *               token:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Password reset successful
 *
 * /auth/profile:
 *   get:
 *     tags: [Auth]
 *     summary: Get authenticated profile
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profile fetched
 *
 * /bookings/weekly-slots:
 *   get:
 *     tags: [Bookings]
 *     summary: Get dynamic weekly slots
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           example: "2026-06-01"
 *     responses:
 *       200:
 *         description: Weekly slots fetched
 *
 * /bookings/slots:
 *   get:
 *     tags: [Bookings]
 *     summary: Get slots for a date
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: date
 *         required: true
 *         schema:
 *           type: string
 *           example: "2026-06-01"
 *     responses:
 *       200:
 *         description: Slots fetched
 *
 * /bookings/create:
 *   post:
 *     tags: [Bookings]
 *     summary: Create booking
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/BookingInput'
 *     responses:
 *       201:
 *         description: Booking created
 *
 * /bookings/{id}/cancel:
 *   put:
 *     tags: [Bookings]
 *     summary: Cancel booking
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Booking cancelled
 *
 * /bookings/my-bookings:
 *   get:
 *     tags: [Bookings]
 *     summary: Get customer booking history
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Bookings fetched
 *
 * /admin/bookings:
 *   get:
 *     tags: [Admin]
 *     summary: View all bookings
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Admin bookings fetched
 *
 * /admin/dashboard:
 *   get:
 *     tags: [Admin]
 *     summary: Admin dashboard
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard fetched
 *
 * /admin/seats:
 *   get:
 *     tags: [Admin]
 *     summary: Get all seats
 *     description: Returns all salon seats. Optionally filter by status.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         required: false
 *         schema:
 *           type: string
 *           enum: [active, deactive]
 *         description: Filter seats by status
 *     responses:
 *       200:
 *         description: Seats fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Seats fetched successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     seats:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Seat'
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *   post:
 *     tags: [Admin]
 *     summary: Create seat
 *     description: Create a new salon seat with seat id, seat name, and optional status.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateSeatInput'
 *     responses:
 *       201:
 *         description: Seat created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Seat created successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     seat:
 *                       $ref: '#/components/schemas/Seat'
 *       409:
 *         description: Seat id already exists
 *       422:
 *         description: Validation failed
 *
 * /admin/seats/{id}:
 *   get:
 *     tags: [Admin]
 *     summary: Get seat by id
 *     description: Get a single seat by MongoDB document id.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Seat MongoDB document id
 *     responses:
 *       200:
 *         description: Seat fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Seat fetched successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     seat:
 *                       $ref: '#/components/schemas/Seat'
 *       404:
 *         description: Seat not found
 *   put:
 *     tags: [Admin]
 *     summary: Update seat
 *     description: Update seat id, seat name, and/or status. At least one field is required.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Seat MongoDB document id
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateSeatInput'
 *     responses:
 *       200:
 *         description: Seat updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Seat updated successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     seat:
 *                       $ref: '#/components/schemas/Seat'
 *       404:
 *         description: Seat not found
 *       409:
 *         description: Seat id already exists
 *       422:
 *         description: Validation failed
 *   delete:
 *     tags: [Admin]
 *     summary: Delete seat
 *     description: Delete a seat by MongoDB document id.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Seat MongoDB document id
 *     responses:
 *       200:
 *         description: Seat deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Seat deleted successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     seat:
 *                       $ref: '#/components/schemas/Seat'
 *       404:
 *         description: Seat not found
 *
 * /admin/services:
 *   get:
 *     tags: [Admin]
 *     summary: Get all services
 *     description: Returns all salon services. Optionally filter by status.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         required: false
 *         schema:
 *           type: string
 *           enum: [active, deactive]
 *         description: Filter services by status
 *     responses:
 *       200:
 *         description: Services fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Services fetched successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     services:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/SalonService'
 *   post:
 *     tags: [Admin]
 *     summary: Create service
 *     description: Create a new salon service with service id, name, duration, pricing, and optional status.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateServiceInput'
 *     responses:
 *       201:
 *         description: Service created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Service created successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     service:
 *                       $ref: '#/components/schemas/SalonService'
 *       409:
 *         description: Service id already exists
 *       422:
 *         description: Validation failed
 *
 * /admin/services/{id}:
 *   get:
 *     tags: [Admin]
 *     summary: Get service by id
 *     description: Get a single service by MongoDB document id.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Service MongoDB document id
 *     responses:
 *       200:
 *         description: Service fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Service fetched successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     service:
 *                       $ref: '#/components/schemas/SalonService'
 *       404:
 *         description: Service not found
 *   put:
 *     tags: [Admin]
 *     summary: Update service
 *     description: Update service id, name, duration, pricing, and/or status. At least one field is required.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Service MongoDB document id
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateServiceInput'
 *     responses:
 *       200:
 *         description: Service updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Service updated successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     service:
 *                       $ref: '#/components/schemas/SalonService'
 *       404:
 *         description: Service not found
 *       409:
 *         description: Service id already exists
 *       422:
 *         description: Validation failed
 *   delete:
 *     tags: [Admin]
 *     summary: Delete service
 *     description: Delete a service by MongoDB document id.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Service MongoDB document id
 *     responses:
 *       200:
 *         description: Service deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Service deleted successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     service:
 *                       $ref: '#/components/schemas/SalonService'
 *       404:
 *         description: Service not found
 *
 * /admin/booking-status/{id}:
 *   put:
 *     tags: [Admin]
 *     summary: Update booking status
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [pending, confirmed, cancelled, completed]
 *     responses:
 *       200:
 *         description: Booking status updated
 *
 * /admin/settings/seats:
 *   put:
 *     tags: [Admin]
 *     summary: Update salon total seat count
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [totalSeats]
 *             properties:
 *               totalSeats:
 *                 type: integer
 *                 example: 5
 *     responses:
 *       200:
 *         description: Seats updated
 *
 * /admin/settings/timing:
 *   put:
 *     tags: [Admin]
 *     summary: Update salon timing
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [openingTime, closingTime, slotDuration]
 *             properties:
 *               openingTime:
 *                 type: string
 *                 example: "09:00"
 *               closingTime:
 *                 type: string
 *                 example: "21:00"
 *               slotDuration:
 *                 type: integer
 *                 example: 60
 *     responses:
 *       200:
 *         description: Timing updated
 *
 * /admin/block-date:
 *   post:
 *     tags: [Admin]
 *     summary: Block a date
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [blockedDate]
 *             properties:
 *               blockedDate:
 *                 type: string
 *                 example: "2026-06-01"
 *               reason:
 *                 type: string
 *     responses:
 *       201:
 *         description: Date blocked
 */
