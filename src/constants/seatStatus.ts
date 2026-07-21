export const SEAT_STATUS = {
  ACTIVE: 'active',
  DEACTIVE: 'deactive'
} as const;

export type SeatStatus = (typeof SEAT_STATUS)[keyof typeof SEAT_STATUS];
export const SEAT_STATUS_VALUES: SeatStatus[] = Object.values(SEAT_STATUS);
