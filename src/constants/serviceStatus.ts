export const SERVICE_STATUS = {
  ACTIVE: 'active',
  DEACTIVE: 'deactive'
} as const;

export type ServiceStatus = (typeof SERVICE_STATUS)[keyof typeof SERVICE_STATUS];
export const SERVICE_STATUS_VALUES: ServiceStatus[] = Object.values(SERVICE_STATUS);
