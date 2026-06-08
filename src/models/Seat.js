import mongoose from 'mongoose';
import { SEAT_STATUS, SEAT_STATUS_VALUES } from '../constants/seatStatus.js';

const seatSchema = new mongoose.Schema(
  {
    seatId: {
      type: Number,
      required: true,
      unique: true,
      min: 1,
      index: true
    },
    seatName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80
    },
    status: {
      type: String,
      enum: SEAT_STATUS_VALUES,
      default: SEAT_STATUS.ACTIVE,
      index: true
    }
  },
  { timestamps: true }
);

export const Seat = mongoose.model('Seat', seatSchema);
