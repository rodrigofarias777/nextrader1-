
import CrudOperations from '@/lib/crud-operations';
import { createSuccessResponse, createErrorResponse } from '@/lib/create-response';
import { requestMiddleware } from '@/lib/api-utils';

export const GET = requestMiddleware(async (request, context) => {
  const user_id = context.payload?.sub;
  
  if (!user_id) {
    return createErrorResponse({
      errorMessage: 'User not authenticated',
      status: 401,
    });
  }

  const tradesCrud = new CrudOperations('trades', context.token);
  const profilesCrud = new CrudOperations('trader_profiles', context.token);
  
  const allTrades = await tradesCrud.findMany({ user_id: parseInt(user_id) });
  const profiles = await profilesCrud.findMany({ user_id: parseInt(user_id) });
  
  const closedTrades = allTrades.filter((t: any) => t.status === 'closed');
  const openTrades = allTrades.filter((t: any) => t.status === 'open');
  
  const winningTrades = closedTrades.filter((t: any) => (t.profit_loss || 0) > 0);
  const losingTrades = closedTrades.filter((t: any) => (t.profit_loss || 0) < 0);
  
  const totalProfitLoss = closedTrades.reduce((sum: number, t: any) => sum + (t.profit_loss || 0), 0);
  const totalWins = winningTrades.reduce((sum: number, t: any) => sum + (t.profit_loss || 0), 0);
  const totalLosses = Math.abs(losingTrades.reduce((sum: number, t: any) => sum + (t.profit_loss || 0), 0));
  
  const winRate = closedTrades.length > 0 ? (winningTrades.length / closedTrades.length) * 100 : 0;
  const profitFactor = totalLosses > 0 ? totalWins / totalLosses : totalWins > 0 ? 999 : 0;
  
  const averageWin = winningTrades.length > 0 ? totalWins / winningTrades.length : 0;
  const averageLoss = losingTrades.length > 0 ? totalLosses / losingTrades.length : 0;
  
  const largestWin = winningTrades.length > 0 ? Math.max(...winningTrades.map((t: any) => t.profit_loss || 0)) : 0;
  const largestLoss = losingTrades.length > 0 ? Math.min(...losingTrades.map((t: any) => t.profit_loss || 0)) : 0;
  
  const currentCapital = profiles.length > 0 ? profiles[0].current_capital : 0;
  const initialCapital = profiles.length > 0 ? profiles[0].initial_capital : 0;
  const totalReturnPercentage = initialCapital > 0 ? ((currentCapital - initialCapital) / initialCapital) * 100 : 0;

  const stats = {
    total_trades: allTrades.length,
    open_trades: openTrades.length,
    closed_trades: closedTrades.length,
    total_profit_loss: totalProfitLoss,
    win_rate: winRate,
    profit_factor: profitFactor,
    average_win: averageWin,
    average_loss: averageLoss,
    largest_win: largestWin,
    largest_loss: largestLoss,
    current_capital: currentCapital,
    total_return_percentage: totalReturnPercentage,
  };

  return createSuccessResponse(stats);
}, true);
