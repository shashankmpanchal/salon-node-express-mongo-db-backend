import mongoose from 'mongoose';
import { BOOKING_STATUS, BOOKING_STATUS_VALUES } from '../constants/bookingStatus.js';
import { PAYMENT_STATUS, PAYMENT_STATUS_VALUES } from '../constants/paymentStatus.js';

const bookingSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    bookingDate: {
      type: Date,
      required: true,
      index: true
    },
    slotTime: {
      type: String,
      required: true,
      trim: true,
      index: true
    },
    seatNumber: {
      type: Number,
      required: true,
      min: 1
    },
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      required: true,
      index: true
    },
    status: {
      type: String,
      enum: BOOKING_STATUS_VALUES,
      default: BOOKING_STATUS.PENDING,
      index: true
    },
    payment: {
      type: String,
      enum: PAYMENT_STATUS_VALUES,
      default: PAYMENT_STATUS.UN_PAID,
      index: true
    },
    cancellationReason: {
      type: String,
      trim: true,
      maxlength: 500
    }
  },
  { timestamps: true }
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

export const Booking = mongoose.model('Booking', bookingSchema);
