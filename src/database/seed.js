import mongoose from 'mongoose';
import { USER_ROLES } from '../constants/roles.js';
import { DEFAULT_SALON_SETTINGS } from '../constants/salon.js';
import { env } from '../config/env.js';
import { connectDB } from './mongoose.js';
import { User } from '../models/User.js';
import { SalonSettings } from '../models/SalonSettings.js';
import { logger } from '../utils/logger.js';

const seed = async () => {
  await connectDB();

  await SalonSettings.findOneAndUpdate(
    { singletonKey: 'salon-settings' },
    { ...DEFAULT_SALON_SETTINGS, singletonKey: 'salon-settings' },
    { upsert: true, returnDocument: 'after', runValidators: true }
  );

  const adminEmail = 'admin@hairsalon.com';
  const existingAdmin = await User.findOne({ email: adminEmail });

  if (!existingAdmin) {
    await User.create({
      name: 'Salon Admin',
      email: adminEmail,
      phone: '+910000000000',
      password: 'Admin@12345',
      role: USER_ROLES.ADMIN
    });
  }

  logger.info('Seed data inserted successfully');
  logger.info(`Admin email: ${adminEmail}`);
  logger.info('Admin password: Admin@12345');
  logger.info(`Database: ${env.MONGODB_URI}`);

  await mongoose.connection.close();
};

seed().catch(async (error) => {
  logger.error(`Seed failed: ${error.message}`, { stack: error.stack });
  await mongoose.connection.close();
  process.exit(1);
});
