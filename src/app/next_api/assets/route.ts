
import CrudOperations from '@/lib/crud-operations';
import { createSuccessResponse, createErrorResponse } from '@/lib/create-response';
import { requestMiddleware, parseQueryParams, validateRequestBody } from '@/lib/api-utils';

export const GET = requestMiddleware(async (request, context) => {
  const { limit, offset, search } = parseQueryParams(request);
  const assetsCrud = new CrudOperations('assets', context.token);
  
  const filters: Record<string, any> = {
    is_active: true,
  };

  if (search) {
    filters.symbol = search;
  }

  const data = await assetsCrud.findMany(filters, { limit, offset });
  return createSuccessResponse(data);
}, true);

export const POST = requestMiddleware(async (request, context) => {
  const body = await validateRequestBody(request);
  
  if (!body.symbol || !body.name || !body.asset_type) {
    return createErrorResponse({
      errorMessage: 'Missing required fields',
      status: 400,
    });
  }

  const assetsCrud = new CrudOperations('assets', context.token);
  const data = await assetsCrud.create({
    ...body,
    is_active: true,
  });
  
  return createSuccessResponse(data, 201);
}, true);
