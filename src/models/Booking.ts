import mongoose, { type Document } from 'mongoose';
import { BOOKING_STATUS, BOOKING_STATUS_VALUES, type BookingStatus } from '../constants/bookingStatus.js';
import { PAYMENT_STATUS, PAYMENT_STATUS_VALUES, type PaymentStatus } from '../constants/paymentStatus.js';

export interface IBooking extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  createdBy: mongoose.Types.ObjectId;
  bookingDate: Date;
  slotTime: string;
  seatNumber: number;
  service: mongoose.Types.ObjectId;
  status: BookingStatus;
  payment: PaymentStatus;
  cancellationReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const bookingSchema = new mongoose.Schema<IBooking>(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    bookingDate: {
      type: Date,
      required: true,
      index: true,
    },
    slotTime: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    seatNumber: {
      type: Number,
      required: true,
      min: 1,
    },
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: BOOKING_STATUS_VALUES,
      default: BOOKING_STATUS.PENDING,
      index: true,
    },
    payment: {
      type: String,
      enum: PAYMENT_STATUS_VALUES,
      default: PAYMENT_STATUS.UN_PAID,
      index: true,
    },
    cancellationReason: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    }
  },
  { timestamps: true },
);

bookingSchema.index(
  { bookingDate: 1, slotTime: 1, seatNumber: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: [BOOKING_STATUS.PENDING, BOOKING_STATUS.CONFIRMED] }
    }
  }
);
bookingSchema.index({ bookingDate: 1, slotTime: 1, status: 1 });
bookingSchema.index({ userId: 1, createdAt: -1 });

bookingSchema.virtual('seat', {
  ref: 'Seat',
  localField: 'seatNumber',
  foreignField: 'seatId',
  justOne: true
});

bookingSchema.set('toJSON', { virtuals: true });
bookingSchema.set('toObject', { virtuals: true });

export const Booking = mongoose.model<IBooking>('Booking', bookingSchema);
