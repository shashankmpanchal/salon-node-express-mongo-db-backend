import mongoose, { type Document } from 'mongoose';

export interface IBlockedDate extends Document {
  _id: mongoose.Types.ObjectId;
  blockedDate: Date;
  reason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const blockedDateSchema = new mongoose.Schema<IBlockedDate>(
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

export const BlockedDate = mongoose.model<IBlockedDate>('BlockedDate', blockedDateSchema);
