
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

  const goalsCrud = new CrudOperations('goals', context.token);
  const data = await goalsCrud.findMany(
    { user_id: parseInt(user_id) },
    {
      limit,
      offset,
      orderBy: {
        column: 'created_at',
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

  if (!body.title || !body.target_value || !body.start_date || !body.end_date) {
    return createErrorResponse({
      errorMessage: 'Missing required fields',
      status: 400,
    });
  }

  const goalsCrud = new CrudOperations('goals', context.token);
  const data = await goalsCrud.create({
    ...body,
    user_id: parseInt(user_id),
    current_value: body.current_value || 0,
    status: body.status || 'active',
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
      errorMessage: 'Goal ID is required',
      status: 400,
    });
  }

  const body = await validateRequestBody(request);
  const goalsCrud = new CrudOperations('goals', context.token);
  
  const existing = await goalsCrud.findById(id);
  if (!existing || existing.user_id !== parseInt(user_id)) {
    return createErrorResponse({
      errorMessage: 'Goal not found',
      status: 404,
    });
  }

  const data = await goalsCrud.update(id, body);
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
      errorMessage: 'Goal ID is required',
      status: 400,
    });
  }

  const goalsCrud = new CrudOperations('goals', context.token);
  
  const existing = await goalsCrud.findById(id);
  if (!existing || existing.user_id !== parseInt(user_id)) {
    return createErrorResponse({
      errorMessage: 'Goal not found',
      status: 404,
    });
  }

  const data = await goalsCrud.delete(id);
  return createSuccessResponse(data);
}, true);
