import mongoose from 'mongoose';

const blockedDateSchema = new mongoose.Schema(
  {
    blockedDate: {
      type: Date,
      required: true,
      unique: true,
      index: true
    },
    reason: {
      type: String,
      trim: true,
      maxlength: 500
    }
  },
  { timestamps: true }
);

export const BlockedDate = mongoose.model('BlockedDate', blockedDateSchema);
