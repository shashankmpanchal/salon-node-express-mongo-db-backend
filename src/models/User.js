import mongoose from 'mongoose';
import { USER_ROLES, USER_ROLE_VALUES } from '../constants/roles.js';
import { comparePassword, hashPassword } from '../utils/password.js';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true
    },
    phone: {
      type: String,
      required: true,
      trim: true,
      index: true
    },
    password: {
      type: String,
      required: true,
      minlength: 8,
      select: false
    },
    role: {
      type: String,
      enum: USER_ROLE_VALUES,
      default: USER_ROLES.CUSTOMER,
      index: true
    },
    refreshToken: {
      type: String,
      select: false
    },
    tokenVersion: {
      type: Number,
      default: 0,
      select: false
    }
  },
  { timestamps: true }
);

userSchema.pre('save', async function hashPasswordBeforeSave() {
  if (!this.isModified('password')) return;
  this.password = await hashPassword(this.password);
});

userSchema.methods.isPasswordMatch = function isPasswordMatch(password) {
  return comparePassword(password, this.password);
};

userSchema.methods.toJSON = function toJSON() {
  const user = this.toObject();
  delete user.password;
  delete user.refreshToken;
  delete user.tokenVersion;
  return user;
};

export const User = mongoose.model('User', userSchema);
