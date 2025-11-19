
import CrudOperations from '@/lib/crud-operations';
import { createSuccessResponse, createErrorResponse } from '@/lib/create-response';
import { requestMiddleware } from '@/lib/api-utils';

export const DELETE = requestMiddleware(async (request, context) => {
  const date = request.nextUrl.searchParams.get('date');
  const user_id = context.payload?.sub;
  
  if (!user_id) {
    return createErrorResponse({
      errorMessage: 'User not authenticated',
      status: 401,
    });
  }

  if (!date) {
    return createErrorResponse({
      errorMessage: 'Date is required',
      status: 400,
    });
  }

  try {
    const tradesCrud = new CrudOperations('trades', context.token);
    const screenshotsCrud = new CrudOperations('trade_screenshots', context.token);
    const notesCrud = new CrudOperations('daily_notes', context.token);

    const targetDate = new Date(date);
    const startOfDay = new Date(targetDate.setHours(0, 0, 0, 0)).toISOString();
    const endOfDay = new Date(targetDate.setHours(23, 59, 59, 999)).toISOString();

    const dayTrades = await tradesCrud.findMany({
      user_id: parseInt(user_id),
    });

    const tradesOnDate = dayTrades.filter((trade: any) => {
      const tradeDate = new Date(trade.entry_date);
      return tradeDate >= new Date(startOfDay) && tradeDate <= new Date(endOfDay);
    });

    for (const trade of tradesOnDate) {
      const screenshots = await screenshotsCrud.findMany({
        user_id: parseInt(user_id),
        trade_id: trade.id,
      });

      for (const screenshot of screenshots) {
        await screenshotsCrud.delete(screenshot.id);
      }

      await tradesCrud.delete(trade.id);
    }

    const dateStr = date.split('T')[0];
    const notes = await notesCrud.findMany({
      user_id: parseInt(user_id),
    });

    const dayNote = notes.find((n: any) => n.note_date.split('T')[0] === dateStr);
    if (dayNote) {
      await notesCrud.delete(dayNote.id);
    }

    return createSuccessResponse({
      message: 'All data for the day cleared successfully',
      deletedTrades: tradesOnDate.length,
    });
  } catch (error: any) {
    console.error('Error clearing day data:', error);
    return createErrorResponse({
      errorMessage: error.message || 'Failed to clear day data',
      status: 500,
    });
  }
}, true);
