
import CrudOperations from '@/lib/crud-operations';
import { createSuccessResponse, createErrorResponse } from '@/lib/create-response';
import { requestMiddleware, parseQueryParams, validateRequestBody } from '@/lib/api-utils';

export const GET = requestMiddleware(async (request, context) => {
  const { limit, offset } = parseQueryParams(request);
  const user_id = context.payload?.sub;
  
  if (!user_id) {
    return createErrorResponse({
      errorMessage: 'User not authenticated',
      status: 401,
    });
  }

  const notesCrud = new CrudOperations('daily_notes', context.token);
  const data = await notesCrud.findMany(
    { user_id: parseInt(user_id) },
    {
      limit,
      offset,
      orderBy: {
        column: 'note_date',
        direction: 'desc',
      },
    }
  );

  return createSuccessResponse(data);
}, true);

export const POST = requestMiddleware(async (request, context) => {
  const body = await validateRequestBody(request);
  const user_id = context.payload?.sub;
  
  if (!user_id) {
    return createErrorResponse({
      errorMessage: 'User not authenticated',
      status: 401,
    });
  }

  if (!body.note_date) {
    return createErrorResponse({
      errorMessage: 'Note date is required',
      status: 400,
    });
  }

  const notesCrud = new CrudOperations('daily_notes', context.token);
  const data = await notesCrud.create({
    ...body,
    user_id: parseInt(user_id),
  });

  return createSuccessResponse(data, 201);
}, true);

export const PUT = requestMiddleware(async (request, context) => {
  const { id } = parseQueryParams(request);
  const user_id = context.payload?.sub;
  
  if (!user_id) {
    return createErrorResponse({
      errorMessage: 'User not authenticated',
      status: 401,
    });
  }

  if (!id) {
    return createErrorResponse({
      errorMessage: 'Note ID is required',
      status: 400,
    });
  }

  const body = await validateRequestBody(request);
  const notesCrud = new CrudOperations('daily_notes', context.token);
  
  const existing = await notesCrud.findById(id);
  if (!existing || existing.user_id !== parseInt(user_id)) {
    return createErrorResponse({
      errorMessage: 'Note not found',
      status: 404,
    });
  }

  const data = await notesCrud.update(id, body);
  return createSuccessResponse(data);
}, true);

export const DELETE = requestMiddleware(async (request, context) => {
  const { id } = parseQueryParams(request);
  const user_id = context.payload?.sub;
  
  if (!user_id) {
    return createErrorResponse({
      errorMessage: 'User not authenticated',
      status: 401,
    });
  }

  if (!id) {
    return createErrorResponse({
      errorMessage: 'Note ID is required',
      status: 400,
    });
  }

  const notesCrud = new CrudOperations('daily_notes', context.token);
  
  const existing = await notesCrud.findById(id);
  if (!existing || existing.user_id !== parseInt(user_id)) {
    return createErrorResponse({
      errorMessage: 'Note not found',
      status: 404,
    });
  }

  const data = await notesCrud.delete(id);
  return createSuccessResponse(data);
}, true);
