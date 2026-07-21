# Hair Salon Booking Backend

Production-ready TypeScript, Node.js, Express, MongoDB, and Mongoose backend for a hair salon seat booking system.

## Features

- Customer registration, login, logout, profile, refresh token, forgot password, and reset password APIs
- JWT access tokens and hashed refresh tokens
- Role-based access control for admin and customer users
- Dynamic daily and weekly slot generation from salon settings
- Seat-based appointment booking with overbooking and double-booking protection
- Booking cancellation, history, admin listing, status updates, blocked dates, and dashboard stats
- Helmet, CORS, HPP, XSS protection, Mongo sanitization, compression, rate limiting, and centralized error handling
- Winston and Morgan logging
- Swagger documentation and Postman collection
- Seed script for default salon settings and admin user

## Project Structure

```text
src
  config
  constants
  controllers
  database
  docs
  helpers
  middlewares
  models
  routes
  schedulers
  services
  utils
  validators
```

## Setup

```bash
cp .env.example .env
npm install
npm run seed
npm run dev
```

For production:

```bash
npm run build
npm start
```

## Default Admin

```text
Email: admin@hairsalon.com
Password: Admin@12345
```

## Environment Variables

```text
NODE_ENV=development
PORT=5000
API_PREFIX=/api
MONGODB_URI=mongodb://127.0.0.1:27017/hair-saloon-booking
JWT_ACCESS_SECRET=replace-with-a-long-access-token-secret
JWT_ACCESS_EXPIRES_IN=7d
JWT_REFRESH_SECRET=replace-with-a-long-refresh-token-secret
JWT_REFRESH_EXPIRES_IN=7d
JWT_RESET_SECRET=replace-with-a-long-password-reset-secret
JWT_RESET_EXPIRES_IN=15m
BCRYPT_SALT_ROUNDS=12
CLIENT_URL=http://localhost:3000
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100
```

## API Docs

Swagger UI is available at:

```text
http://localhost:5000/api-docs
```

Postman collection:

```text
src/docs/postman_collection.json
```

## Main APIs

```text
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/refresh-token
POST   /api/auth/logout
POST   /api/auth/forgot-password
POST   /api/auth/reset-password
GET    /api/auth/profile

GET    /api/bookings/weekly-slots
GET    /api/bookings/slots?date=YYYY-MM-DD
POST   /api/bookings/create
PUT    /api/bookings/:id/cancel
GET    /api/bookings/my-bookings

GET    /api/admin/bookings
GET    /api/admin/dashboard
PUT    /api/admin/booking-status/:id
PUT    /api/admin/settings/seats
PUT    /api/admin/settings/timing
POST   /api/admin/block-date

GET    /api/health
```

Versioned aliases are also available under `/api/v1`.
