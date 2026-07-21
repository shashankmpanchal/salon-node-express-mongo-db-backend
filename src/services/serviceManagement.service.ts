import type { SortOrder } from 'mongoose';
import { Service } from '../models/Service.js';
import { SERVICE_STATUS } from '../constants/serviceStatus.js';
import { ApiError } from '../utils/ApiError.js';
import { buildPaginationMeta, getPagination } from '../utils/pagination.js';
import type { CreateServiceInput, PaginationQuery, UpdateServiceInput } from '../types/index.js';
import { syncTotalServicesCount } from './salonSettings.service.js';

const SERVICE_SORT_FIELDS = [
  'serviceId',
  'name',
  'duration',
  'pricing',
  'status',
  'createdAt',
  'updatedAt',
] as const;

const getNextServiceId = async (): Promise<number> => {
  const latestService = await Service.findOne()
    .sort({ serviceId: -1 })
    .select('serviceId')
    .lean();
  return (latestService?.serviceId ?? 0) + 1;
};

export const createService = async ({
  serviceId,
  name,
  duration,
  status = SERVICE_STATUS.ACTIVE,
  pricing
}: CreateServiceInput) => {
  const resolvedServiceId = serviceId ?? (await getNextServiceId());

  if (serviceId !== undefined) {
    const existingService = await Service.findOne({
      serviceId: resolvedServiceId,
    });
    if (existingService) {
      throw new ApiError(409, 'Service id already exists');
    }
  }

  const service = await Service.create({
    serviceId: resolvedServiceId,
    name,
    duration,
    status,
    pricing,
  });
  await syncTotalServicesCount();
  return service;
};

export const getAllServices = async (query: PaginationQuery = {}) => {
  const { page, limit, skip } = getPagination(query);
  const filter: Record<string, unknown> = {};

  if (query.status) filter.status = query.status;

  if (query.search) {
    const searchRegex = { $regex: query.search, $options: 'i' };
    const searchConditions: Record<string, unknown>[] = [{ name: searchRegex }];
    const serviceId = Number(query.search);
    if (!Number.isNaN(serviceId)) {
      searchConditions.push({ serviceId });
    }
    filter.$or = searchConditions;
  }

  const sortField = SERVICE_SORT_FIELDS.includes(query.sortBy as (typeof SERVICE_SORT_FIELDS)[number])
    ? query.sortBy!
    : 'serviceId';
  const sortDirection: SortOrder = query.orderBy === 'desc' ? -1 : 1;
  const sort: Record<string, SortOrder> = { [sortField]: sortDirection };

  const [services, total] = await Promise.all([
    Service.find(filter).sort(sort).skip(skip).limit(limit),
    Service.countDocuments(filter),
  ]);

  return {
    services,
    pagination: buildPaginationMeta(page, limit, total),
  };
};

export const getServicesList = async () => {
  return Service.find({ status: SERVICE_STATUS.ACTIVE })
    .sort({ serviceId: 1 })
    .lean();
};

export const getActiveServiceByServiceId = async (serviceId: number | string) => {
  const service = await Service.findOne({
    serviceId: Number(serviceId),
    status: SERVICE_STATUS.ACTIVE,
  });

  if (!service) {
    throw new ApiError(400, 'Selected service is not available for booking');
  }

  return service;
};

export const getServiceById = async (id: string) => {
  const service = await Service.findById(id);
  if (!service) {
    throw new ApiError(404, 'Service not found');
  }

  return service;
};

export const updateService = async (id: string, { serviceId, name, duration, status, pricing }: UpdateServiceInput) => {
  const service = await Service.findById(id);
  if (!service) {
    throw new ApiError(404, 'Service not found');
  }

  if (serviceId !== undefined && serviceId !== service.serviceId) {
    const duplicateService = await Service.findOne({ serviceId, _id: { $ne: id } });
    if (duplicateService) {
      throw new ApiError(409, 'Service id already exists');
    }
    service.serviceId = serviceId;
  }

  if (name !== undefined) service.name = name;
  if (duration !== undefined) service.duration = duration;
  if (status !== undefined) service.status = status;
  if (pricing !== undefined) service.pricing = pricing;

  await service.save();
  await syncTotalServicesCount();
  return service;
};

export const deleteService = async (id: string) => {
  const service = await Service.findByIdAndDelete(id);
  if (!service) {
    throw new ApiError(404, 'Service not found');
  }

  await syncTotalServicesCount();
  return service;
};
