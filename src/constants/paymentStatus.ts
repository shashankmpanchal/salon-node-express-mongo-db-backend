export const PAYMENT_STATUS = {
  PAID: 'paid',
  UN_PAID: 'un-paid'
} as const;

export type PaymentStatus = (typeof PAYMENT_STATUS)[keyof typeof PAYMENT_STATUS];
export const PAYMENT_STATUS_VALUES: PaymentStatus[] = Object.values(PAYMENT_STATUS);
