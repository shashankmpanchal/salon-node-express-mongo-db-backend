import { Service } from '../models/Service.js';
import { SERVICE_STATUS } from '../constants/serviceStatus.js';
import { ApiError } from '../utils/ApiError.js';
import { buildPaginationMeta, getPagination } from '../utils/pagination.js';

const SERVICE_SORT_FIELDS = [
  'serviceId',
  'name',
  'duration',
  'pricing',
  'status',
  'createdAt',
  'updatedAt',
];

const getNextServiceId = async () => {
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
}) => {
  const resolvedServiceId = serviceId ?? (await getNextServiceId());

  if (serviceId !== undefined) {
    const existingService = await Service.findOne({
      serviceId: resolvedServiceId,
    });
    if (existingService) {
      throw new ApiError(409, 'Service id already exists');
    }
  }

  return Service.create({
    serviceId: resolvedServiceId,
    name,
    duration,
    status,
    pricing,
  });
};

export const getAllServices = async (query = {}) => {
  const { page, limit, skip } = getPagination(query);
  const filter = {};

  if (query.status) filter.status = query.status;

  if (query.search) {
    const searchRegex = { $regex: query.search, $options: 'i' };
    const searchConditions = [{ name: searchRegex }];
    const serviceId = Number(query.search);
    if (!Number.isNaN(serviceId)) {
      searchConditions.push({ serviceId });
    }
    filter.$or = searchConditions;
  }

  const sortField = SERVICE_SORT_FIELDS.includes(query.sortBy)
    ? query.sortBy
    : 'serviceId';
  const sortDirection = query.orderBy === 'desc' ? -1 : 1;
  const sort = { [sortField]: sortDirection };

  const [services, total] = await Promise.all([
    Service.find(filter).sort(sort).skip(skip).limit(limit),
    Service.countDocuments(filter),
  ]);

  return {
    services,
    pagination: buildPaginationMeta(page, limit, total),
  };
};

export const getServiceById = async (id) => {
  const service = await Service.findById(id);
  if (!service) {
    throw new ApiError(404, 'Service not found');
  }

  return service;
};

export const updateService = async (id, { serviceId, name, duration, status, pricing }) => {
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
  return service;
};

export const deleteService = async (id) => {
  const service = await Service.findByIdAndDelete(id);
  if (!service) {
    throw new ApiError(404, 'Service not found');
  }

  return service;
};
