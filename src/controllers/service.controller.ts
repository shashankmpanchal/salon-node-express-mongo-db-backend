import { asyncHandler } from '../utils/asyncHandler.js';
import { successResponse } from '../utils/apiResponse.js';
import { ensureObjectId } from '../services/booking.service.js';
import { getRouteParam } from '../utils/routeParams.js';
import {
  createService,
  deleteService,
  getAllServices,
  getServicesList,
  getServiceById,
  updateService
} from '../services/serviceManagement.service.js';

export const create = asyncHandler(async (req, res) => {
  const service = await createService(req.body);
  return successResponse(res, 'Service created successfully', { service }, 201);
});

export const list = asyncHandler(async (req, res) => {
  const result = await getAllServices(req.query);
  return successResponse(res, 'Services fetched successfully', result);
});

export const listAll = asyncHandler(async (req, res) => {
  const services = await getServicesList();
  return successResponse(res, 'Services fetched successfully', { services });
});

export const getOne = asyncHandler(async (req, res) => {
  const serviceId = getRouteParam(req.params.id, 'service id');
  ensureObjectId(serviceId, 'service id');
  const service = await getServiceById(serviceId);
  return successResponse(res, 'Service fetched successfully', { service });
});

export const update = asyncHandler(async (req, res) => {
  const serviceId = getRouteParam(req.params.id, 'service id');
  ensureObjectId(serviceId, 'service id');
  const service = await updateService(serviceId, req.body);
  return successResponse(res, 'Service updated successfully', { service });
});

export const remove = asyncHandler(async (req, res) => {
  const serviceId = getRouteParam(req.params.id, 'service id');
  ensureObjectId(serviceId, 'service id');
  const service = await deleteService(serviceId);
  return successResponse(res, 'Service deleted successfully', { service });
});
