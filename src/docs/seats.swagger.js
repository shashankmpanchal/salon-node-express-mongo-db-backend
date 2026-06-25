/**
 * @swagger
 * tags:
 *   - name: Seats
 *     description: Admin seat management APIs
 *
 * /admin/seats:
 *   get:
 *     tags: [Seats]
 *     summary: Get all seats
 *     description: Returns paginated salon seats with optional search, filter, and sorting.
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
 *       - in: query
 *         name: search
 *         required: false
 *         schema:
 *           type: string
 *         description: Search by seat name or seat id
 *       - in: query
 *         name: page
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Items per page
 *       - in: query
 *         name: sortBy
 *         required: false
 *         schema:
 *           type: string
 *           enum: [seatId, seatName, status, createdAt, updatedAt]
 *           default: seatId
 *         description: Field to sort by
 *       - in: query
 *         name: orderBy
 *         required: false
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: asc
 *         description: Sort direction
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
 *                     pagination:
 *                       type: object
 *                       properties:
 *                         page:
 *                           type: integer
 *                           example: 1
 *                         limit:
 *                           type: integer
 *                           example: 10
 *                         total:
 *                           type: integer
 *                           example: 25
 *                         pages:
 *                           type: integer
 *                           example: 3
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *
 * /admin/seats/all:
 *   get:
 *     tags: [Seats]
 *     summary: Get all seats (simple list)
 *     description: Returns all seats with id, name, and seatId. No pagination or filters.
 *     security:
 *       - bearerAuth: []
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
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: string
 *                             example: 665f1a2b3c4d5e6f7a8b9c0d
 *                           name:
 *                             type: string
 *                             example: Chair 1
 *                           seatId:
 *                             type: integer
 *                             example: 1
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *   post:
 *     tags: [Seats]
 *     summary: Create seat
 *     description: Create a new salon seat. seatId is optional and auto-incremented when omitted.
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
 *     tags: [Seats]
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
 *     tags: [Seats]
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
 *     tags: [Seats]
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
 */
