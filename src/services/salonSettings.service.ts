import { SalonSettings } from '../models/SalonSettings.js';
import { Seat } from '../models/Seat.js';
import { Service } from '../models/Service.js';
import { DEFAULT_SALON_SETTINGS } from '../constants/salon.js';
import { ApiError } from '../utils/ApiError.js';
import { parseTimeToMinutes } from '../utils/date.js';
import type { SalonSettingsShape } from '../types/index.js';

export const getSalonSettings = async () => {
  const settings = await SalonSettings.findOneAndUpdate(
    { singletonKey: 'salon-settings' },
    { $setOnInsert: { ...DEFAULT_SALON_SETTINGS, singletonKey: 'salon-settings' } },
    { returnDocument: 'after', upsert: true }
  );

  return settings;
};

export const updateTotalSeats = async (totalSeats: number) => {
  return SalonSettings.findOneAndUpdate(
    { singletonKey: 'salon-settings' },
    { totalSeats },
    { returnDocument: 'after', upsert: true, runValidators: true }
  );
};

export const updateTotalServices = async (totalServices: number) => {
  return SalonSettings.findOneAndUpdate(
    { singletonKey: 'salon-settings' },
    { totalServices },
    { returnDocument: 'after', upsert: true, runValidators: true },
  );
};

export const syncTotalSeatsCount = async () => {
  const totalSeats = await Seat.countDocuments();
  return updateTotalSeats(totalSeats);
};

export const syncTotalServicesCount = async () => {
  const totalServices = await Service.countDocuments();
  return updateTotalServices(totalServices);
};

export const updateSalonTiming = async ({
  openingTime,
  closingTime,
  slotDuration
}: Pick<SalonSettingsShape, 'openingTime' | 'closingTime' | 'slotDuration'>) => {
  if (parseTimeToMinutes(openingTime) >= parseTimeToMinutes(closingTime)) {
    throw new ApiError(400, 'Opening time must be before closing time');
  }

  return SalonSettings.findOneAndUpdate(
    { singletonKey: 'salon-settings' },
    { openingTime, closingTime, slotDuration },
    { returnDocument: 'after', upsert: true, runValidators: true }
  );
};
