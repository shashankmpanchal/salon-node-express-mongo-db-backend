import { asyncHandler } from '../utils/asyncHandler.js';
import { successResponse } from '../utils/apiResponse.js';
import { ensureObjectId } from '../services/booking.service.js';
import {
  createService,
  deleteService,
  getAllServices,
  getServiceById,
  updateService
} from '../services/serviceManagement.service.js';

export const create = asyncHandler(async (req, res) => {
  const service = await createService(req.body);
  return successResponse(res, 'Service created successfully', { service }, 201);
});

export const list = asyncHandler(async (req, res) => {
  const services = await getAllServices(req.query);
  return successResponse(res, 'Services fetched successfully', { services });
});

export const getOne = asyncHandler(async (req, res) => {
  ensureObjectId(req.params.id, 'service id');
  const service = await getServiceById(req.params.id);
  return successResponse(res, 'Service fetched successfully', { service });
});

export const update = asyncHandler(async (req, res) => {
  ensureObjectId(req.params.id, 'service id');
  const service = await updateService(req.params.id, req.body);
  return successResponse(res, 'Service updated successfully', { service });
});

export const remove = asyncHandler(async (req, res) => {
  ensureObjectId(req.params.id, 'service id');
  const service = await deleteService(req.params.id);
  return successResponse(res, 'Service deleted successfully', { service });
});
