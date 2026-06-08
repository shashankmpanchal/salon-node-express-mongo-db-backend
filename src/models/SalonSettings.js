import mongoose from 'mongoose';
import { DEFAULT_SALON_SETTINGS } from '../constants/salon.js';

const salonSettingsSchema = new mongoose.Schema(
  {
    totalSeats: {
      type: Number,
      required: true,
      min: 1,
      max: 500,
      default: DEFAULT_SALON_SETTINGS.totalSeats
    },
    openingTime: {
      type: String,
      required: true,
      default: DEFAULT_SALON_SETTINGS.openingTime
    },
    closingTime: {
      type: String,
      required: true,
      default: DEFAULT_SALON_SETTINGS.closingTime
    },
    slotDuration: {
      type: Number,
      required: true,
      min: 15,
      max: 240,
      default: DEFAULT_SALON_SETTINGS.slotDuration
    },
    bookingPrice: {
      type: Number,
      required: true,
      min: 0,
      default: DEFAULT_SALON_SETTINGS.bookingPrice
    },
    singletonKey: {
      type: String,
      unique: true,
      default: 'salon-settings'
    }
  },
  { timestamps: true }
);

export const SalonSettings = mongoose.model('SalonSettings', salonSettingsSchema);
