import mongoose, { type Document } from 'mongoose';
import { SEAT_STATUS, SEAT_STATUS_VALUES, type SeatStatus } from '../constants/seatStatus.js';

export interface ISeat extends Document {
  _id: mongoose.Types.ObjectId;
  seatId: number;
  seatName: string;
  status: SeatStatus;
  createdAt: Date;
  updatedAt: Date;
}

const seatSchema = new mongoose.Schema<ISeat>(
  {
    seatId: {
      type: Number,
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

export const Seat = mongoose.model<ISeat>('Seat', seatSchema);
