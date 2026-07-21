import { DATE_FORMAT_REGEX } from '../constants/salon.js';
import type { SalonSettingsShape } from '../types/index.js';

export const isValidDateString = (dateString: string): boolean => {
  if (!DATE_FORMAT_REGEX.test(dateString)) return false;
  const date = new Date(`${dateString}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === dateString;
};

export const toDateOnly = (dateString: string): Date => {
  return new Date(`${dateString}T00:00:00.000Z`);
};

export const formatDateOnly = (date: Date): string => {
  return date.toISOString().slice(0, 10);
};

export const formatDateOnlyLocal = (date: Date = new Date()): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const isToday = (dateString: string): boolean => formatDateOnlyLocal() === dateString;

export const slotLabelToMinutes = (slotLabel: string): number | null => {
  const match = /^(\d{1,2}):(\d{2})\s?(AM|PM)$/i.exec(slotLabel.trim());
  if (!match) return null;

  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const period = match[3].toUpperCase();

  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;

  return hours * 60 + minutes;
};

export const isSlotTimePassed = (dateString: string, slotLabel: string): boolean => {
  if (!isToday(dateString)) return false;

  const slotMinutes = slotLabelToMinutes(slotLabel);
  if (slotMinutes === null) return false;

  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  return currentMinutes >= slotMinutes;
};

export const isPastDate = (dateString: string): boolean => {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  return toDateOnly(dateString) < today;
};

export const addDays = (date: Date, days: number): Date => {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result;
};

export const parseTimeToMinutes = (time: string): number => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

export const formatMinutesToLabel = (totalMinutes: number): string => {
  const hours24 = Math.floor(totalMinutes / 60) % 24;
  const minutes = totalMinutes % 60;
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 || 12;
  return `${String(hours12).padStart(2, '0')}:${String(minutes).padStart(2, '0')} ${period}`;
};

export const normalizeSlotTime = (slotTime: string): string | null => {
  const match = /^(\d{1,2}):(\d{2})\s?(AM|PM)$/i.exec(slotTime.trim());
  if (!match) return null;

  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const period = match[3].toUpperCase();

  if (hours < 1 || hours > 12 || minutes < 0 || minutes > 59) return null;
  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;

  return formatMinutesToLabel(hours * 60 + minutes);
};

export const generateSlotLabels = (settings: Pick<SalonSettingsShape, 'openingTime' | 'closingTime' | 'slotDuration'>): string[] => {
  const opening = parseTimeToMinutes(settings.openingTime);
  const closing = parseTimeToMinutes(settings.closingTime);
  const duration = settings.slotDuration;
  const slots: string[] = [];

  for (let minutes = opening; minutes <= closing; minutes += duration) {
    slots.push(formatMinutesToLabel(minutes));
  }

  return slots;
};
