import { SalonSettings } from '../models/SalonSettings.js';
import { DEFAULT_SALON_SETTINGS } from '../constants/salon.js';
import { ApiError } from '../utils/ApiError.js';
import { parseTimeToMinutes } from '../utils/date.js';

export const getSalonSettings = async () => {
  const settings = await SalonSettings.findOneAndUpdate(
    { singletonKey: 'salon-settings' },
    { $setOnInsert: { ...DEFAULT_SALON_SETTINGS, singletonKey: 'salon-settings' } },
    { returnDocument: 'after', upsert: true }
  );

  return settings;
};

export const updateTotalSeats = async (totalSeats) => {
  return SalonSettings.findOneAndUpdate(
    { singletonKey: 'salon-settings' },
    { totalSeats },
    { returnDocument: 'after', upsert: true, runValidators: true }
  );
};

export const updateSalonTiming = async ({ openingTime, closingTime, slotDuration }) => {
  if (parseTimeToMinutes(openingTime) >= parseTimeToMinutes(closingTime)) {
    throw new ApiError(400, 'Opening time must be before closing time');
  }

  return SalonSettings.findOneAndUpdate(
    { singletonKey: 'salon-settings' },
    { openingTime, closingTime, slotDuration },
    { returnDocument: 'after', upsert: true, runValidators: true }
  );
};
