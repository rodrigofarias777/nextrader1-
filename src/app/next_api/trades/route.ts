
import CrudOperations from '@/lib/crud-operations';
import { createSuccessResponse, createErrorResponse } from '@/lib/create-response';
import { requestMiddleware, parseQueryParams, validateRequestBody } from '@/lib/api-utils';

async function updateTraderCapital(user_id: number, token: string) {
  const tradesCrud = new CrudOperations('trades', token);
  const profilesCrud = new CrudOperations('trader_profiles', token);

  const allTrades = await tradesCrud.findMany({ user_id });
  const closedTrades = allTrades.filter((t: any) => t.status === 'closed');
  
  const totalProfitLoss = closedTrades.reduce((sum: number, t: any) => sum + (t.profit_loss || 0), 0);
  
  const profiles = await profilesCrud.findMany({ user_id });
  
  if (profiles && profiles.length > 0) {
    const profile = profiles[0];
    const newCapital = profile.initial_capital + totalProfitLoss;
    
    await profilesCrud.update(profile.id, {
      current_capital: newCapital,
      updated_at: new Date().toISOString(),
    });
  }
}

export const GET = requestMiddleware(async (request, context) => {
  const { limit, offset, search } = parseQueryParams(request);
  const user_id = context.payload?.sub;
  
  if (!user_id) {
    return createErrorResponse({
      errorMessage: 'User not authenticated',
      status: 401,
    });
  }

  const tradesCrud = new CrudOperations('trades', context.token);
  
  const filters: Record<string, any> = {
    user_id: parseInt(user_id),
  };

  if (search) {
    filters.status = search;
  }

  const data = await tradesCrud.findMany(filters, {
    limit,
    offset,
    orderBy: {
      column: 'entry_date',
      direction: 'desc',
    },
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

  if (!body.asset_id || !body.trade_type || !body.quantity || !body.entry_price || !body.entry_date) {
    return createErrorResponse({
      errorMessage: 'Missing required fields',
      status: 400,
    });
  }

  const tradesCrud = new CrudOperations('trades', context.token);
  
  const tradeData = {
    ...body,
    user_id: parseInt(user_id),
    status: body.status || 'open',
    commission: body.commission || 0,
    fees: body.fees || 0,
  };

  if (body.exit_price && body.entry_price) {
    const profitLoss = body.trade_type === 'long'
      ? (body.exit_price - body.entry_price) * body.quantity
      : (body.entry_price - body.exit_price) * body.quantity;
    
    tradeData.profit_loss = profitLoss - (body.commission || 0) - (body.fees || 0);
    tradeData.profit_loss_percentage = ((profitLoss / (body.entry_price * body.quantity)) * 100);
  }

  const data = await tradesCrud.create(tradeData);
  
  await updateTraderCapital(parseInt(user_id), context.token);
  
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
      errorMessage: 'Trade ID is required',
      status: 400,
    });
  }

  const body = await validateRequestBody(request);
  const tradesCrud = new CrudOperations('trades', context.token);
  
  const existing = await tradesCrud.findById(id);
  if (!existing || existing.user_id !== parseInt(user_id)) {
    return createErrorResponse({
      errorMessage: 'Trade not found',
      status: 404,
    });
  }

  if (body.exit_price && body.entry_price) {
    const profitLoss = body.trade_type === 'long'
      ? (body.exit_price - body.entry_price) * body.quantity
      : (body.entry_price - body.exit_price) * body.quantity;
    
    body.profit_loss = profitLoss - (body.commission || 0) - (body.fees || 0);
    body.profit_loss_percentage = ((profitLoss / (body.entry_price * body.quantity)) * 100);
  }

  const data = await tradesCrud.update(id, body);
  
  await updateTraderCapital(parseInt(user_id), context.token);
  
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
      errorMessage: 'Trade ID is required',
      status: 400,
    });
  }

  const tradesCrud = new CrudOperations('trades', context.token);
  
  const existing = await tradesCrud.findById(id);
  if (!existing || existing.user_id !== parseInt(user_id)) {
    return createErrorResponse({
      errorMessage: 'Trade not found',
      status: 404,
    });
  }

  const data = await tradesCrud.delete(id);
  
  await updateTraderCapital(parseInt(user_id), context.token);
  
  return createSuccessResponse(data);
}, true);
