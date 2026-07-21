import mongoose, { type Document } from 'mongoose';
import { DEFAULT_SALON_SETTINGS } from '../constants/salon.js';

export interface ISalonSettings extends Document {
  _id: mongoose.Types.ObjectId;
  totalSeats: number;
  totalServices: number;
  openingTime: string;
  closingTime: string;
  slotDuration: number;
  singletonKey: string;
  createdAt: Date;
  updatedAt: Date;
}

const salonSettingsSchema = new mongoose.Schema<ISalonSettings>(
  {
    totalSeats: {
      type: Number,
      required: true,
      min: 0,
      max: 500,
      default: DEFAULT_SALON_SETTINGS.totalSeats,
    },
    totalServices: {
      type: Number,
      required: true,
      min: 0,
      max: 500,
      default: DEFAULT_SALON_SETTINGS.totalServices,
    },
    openingTime: {
      type: String,
      required: true,
      default: DEFAULT_SALON_SETTINGS.openingTime,
    },
    closingTime: {
      type: String,
      required: true,
      default: DEFAULT_SALON_SETTINGS.closingTime,
    },
    slotDuration: {
      type: Number,
      required: true,
      min: 15,
      max: 240,
      default: DEFAULT_SALON_SETTINGS.slotDuration,
    },
    singletonKey: {
      type: String,
      unique: true,
      default: 'salon-settings',
    },
  },
  { timestamps: true },
);

export const SalonSettings = mongoose.model<ISalonSettings>('SalonSettings', salonSettingsSchema);
