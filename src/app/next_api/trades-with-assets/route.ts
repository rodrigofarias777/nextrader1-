
import CrudOperations from '@/lib/crud-operations';
import { createSuccessResponse, createErrorResponse } from '@/lib/create-response';
import { requestMiddleware, parseQueryParams } from '@/lib/api-utils';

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
  const assetsCrud = new CrudOperations('assets', context.token);
  const screenshotsCrud = new CrudOperations('trade_screenshots', context.token);
  
  const filters: Record<string, any> = {
    user_id: parseInt(user_id),
  };

  if (search) {
    filters.status = search;
  }

  const trades = await tradesCrud.findMany(filters, {
    limit,
    offset,
    orderBy: {
      column: 'entry_date',
      direction: 'desc',
    },
  });

  const tradesWithAssets = await Promise.all(
    trades.map(async (trade: any) => {
      const asset = await assetsCrud.findById(trade.asset_id);
      
      const screenshots = await screenshotsCrud.findMany({
        user_id: parseInt(user_id),
        trade_id: trade.id,
      });
      
      return {
        ...trade,
        asset_symbol: asset?.symbol || `Asset ${trade.asset_id}`,
        asset_name: asset?.name || '',
        screenshot_url: screenshots && screenshots.length > 0 ? screenshots[0].file_url : null,
      };
    })
  );

  return createSuccessResponse(tradesWithAssets);
}, true);
