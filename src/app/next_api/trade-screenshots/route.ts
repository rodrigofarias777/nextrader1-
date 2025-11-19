
import CrudOperations from '@/lib/crud-operations';
import { createSuccessResponse, createErrorResponse } from '@/lib/create-response';
import { requestMiddleware, parseQueryParams, validateRequestBody } from '@/lib/api-utils';

export const GET = requestMiddleware(async (request, context) => {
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
      errorMessage: 'Trade ID is required',
      status: 400,
    });
  }

  const screenshotsCrud = new CrudOperations('trade_screenshots', context.token);
  const data = await screenshotsCrud.findMany({
    user_id: parseInt(user_id),
    trade_id: parseInt(id),
  });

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

  if (!body.trade_id || !body.file_url) {
    return createErrorResponse({
      errorMessage: 'Missing required fields',
      status: 400,
    });
  }

  const screenshotsCrud = new CrudOperations('trade_screenshots', context.token);
  const data = await screenshotsCrud.create({
    ...body,
    user_id: parseInt(user_id),
    uploaded_at: new Date().toISOString(),
  });

  return createSuccessResponse(data, 201);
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
      errorMessage: 'Screenshot ID is required',
      status: 400,
    });
  }

  const screenshotsCrud = new CrudOperations('trade_screenshots', context.token);
  
  const existing = await screenshotsCrud.findById(id);
  if (!existing || existing.user_id !== parseInt(user_id)) {
    return createErrorResponse({
      errorMessage: 'Screenshot not found',
      status: 404,
    });
  }

  const data = await screenshotsCrud.delete(id);
  return createSuccessResponse(data);
}, true);
