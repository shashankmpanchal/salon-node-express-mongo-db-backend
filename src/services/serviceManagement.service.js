import { Service } from '../models/Service.js';
import { SERVICE_STATUS } from '../constants/serviceStatus.js';
import { ApiError } from '../utils/ApiError.js';

export const createService = async ({
  serviceId,
  name,
  duration,
  status = SERVICE_STATUS.ACTIVE,
  pricing
}) => {
  const existingService = await Service.findOne({ serviceId });
  if (existingService) {
    throw new ApiError(409, 'Service id already exists');
  }

  return Service.create({ serviceId, name, duration, status, pricing });
};

export const getAllServices = async (query = {}) => {
  const filter = {};
  if (query.status) filter.status = query.status;

  return Service.find(filter).sort({ serviceId: 1 });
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
