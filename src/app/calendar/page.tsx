
'use client';

import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api-client';
import { Trade, TradeScreenshot, DailyNote } from '@/types/trading';
import { ChevronLeft, ChevronRight, Download, RotateCcw, EyeOff, Plus, TrendingUp, Target, DollarSign, BarChart3, Activity, FileText, Trash2, Pencil } from 'lucide-react';
import { cn } from '@/lib/utils';
import NewTradeDialog from '@/components/calendar/NewTradeDialog';
import { TradeScreenshotExport } from '@/components/calendar/TradeScreenshotExport';
import { toast } from 'sonner';

interface MonthStats {
  totalTrades: number;
  winRate: number;
  totalResult: number;
  riskReturn: number;
  avgPerTrade: number;
  wins: number;
  losses: number;
  breakeven: number;
  status: 'positive' | 'negative' | 'neutral';
}

interface DayTrade {
  date: string;
  trades: Trade[];
  totalResult: number;
  tradeCount: number;
}

interface WeekSummary {
  weekNumber: number;
  totalResult: number;
  tradeCount: number;
}

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [trades, setTrades] = useState<Trade[]>([]);
  const [loading, setLoading] = useState(true);
  const [monthStats, setMonthStats] = useState<MonthStats | null>(null);
  const [newTradeDialogOpen, setNewTradeDialogOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedDayTrades, setSelectedDayTrades] = useState<Trade[]>([]);
  const [hideValues, setHideValues] = useState(false);
  const [editingTrade, setEditingTrade] = useState<Trade | undefined>(undefined);

  useEffect(() => {
    fetchTrades();
  }, [currentDate]);

  const fetchTrades = async () => {
    try {
      setLoading(true);
      const data = await api.get<Trade[]>('/trades-with-assets');
      setTrades(data);
      calculateMonthStats(data);
    } catch (error) {
      console.error('Erro ao carregar trades:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateMonthStats = (allTrades: Trade[]) => {
    const monthStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const monthEnd = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);

    const monthTrades = allTrades.filter(trade => {
      const tradeDate = new Date(trade.entry_date);
      return tradeDate >= monthStart && tradeDate <= monthEnd;
    });

    const closedTrades = monthTrades.filter(t => t.status === 'closed');
    const wins = closedTrades.filter(t => (t.profit_loss || 0) > 0);
    const losses = closedTrades.filter(t => (t.profit_loss || 0) < 0);
    const breakeven = closedTrades.filter(t => (t.profit_loss || 0) === 0);

    const totalResult = closedTrades.reduce((sum, t) => sum + (t.profit_loss || 0), 0);
    const winRate = closedTrades.length > 0 ? (wins.length / closedTrades.length) * 100 : 0;
    const avgPerTrade = closedTrades.length > 0 ? totalResult / closedTrades.length : 0;

    const totalWins = wins.reduce((sum, t) => sum + (t.profit_loss || 0), 0);
    const totalLosses = Math.abs(losses.reduce((sum, t) => sum + (t.profit_loss || 0), 0));
    const riskReturn = totalLosses > 0 ? totalWins / totalLosses : 0;

    setMonthStats({
      totalTrades: closedTrades.length,
      winRate,
      totalResult,
      riskReturn,
      avgPerTrade,
      wins: wins.length,
      losses: losses.length,
      breakeven: breakeven.length,
      status: totalResult > 0 ? 'positive' : totalResult < 0 ? 'negative' : 'neutral'
    });
  };

  const getDaysInMonth = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days: (Date | null)[] = [];
    
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }

    return days;
  };

  const getTradesForDay = (date: Date | null): DayTrade | null => {
    if (!date) return null;

    const dayTrades = trades.filter(trade => {
      const tradeDate = new Date(trade.entry_date);
      return tradeDate.toDateString() === date.toDateString();
    });

    if (dayTrades.length === 0) return null;

    const closedTrades = dayTrades.filter(t => t.status === 'closed');
    const totalResult = closedTrades.reduce((sum, t) => sum + (t.profit_loss || 0), 0);

    return {
      date: date.toISOString(),
      trades: dayTrades,
      totalResult,
      tradeCount: closedTrades.length
    };
  };

  const getWeekSummaries = (): WeekSummary[] => {
    const days = getDaysInMonth();
    const weeks: WeekSummary[] = [];
    let currentWeek: Date[] = [];
    let weekNumber = 1;

    days.forEach((day, index) => {
      if (day) {
        currentWeek.push(day);
      }

      if ((index + 1) % 7 === 0 || index === days.length - 1) {
        if (currentWeek.length > 0) {
          const weekTrades = currentWeek.flatMap(d => {
            const dayData = getTradesForDay(d);
            return dayData ? dayData.trades.filter(t => t.status === 'closed') : [];
          });

          const totalResult = weekTrades.reduce((sum, t) => sum + (t.profit_loss || 0), 0);

          weeks.push({
            weekNumber,
            totalResult,
            tradeCount: weekTrades.length
          });

          weekNumber++;
          currentWeek = [];
        }
      }
    });

    return weeks;
  };

  const handleDayClick = async (date: Date | null) => {
    if (!date) return;
    
    const dayData = getTradesForDay(date);
    setSelectedDate(date);
    setSelectedDayTrades(dayData?.trades || []);
  };

  const handleNewTrade = () => {
    setEditingTrade(undefined);
    setNewTradeDialogOpen(true);
  };

  const handleTradeUpdated = async () => {
    await fetchTrades();
    if (selectedDate) {
      const dayData = getTradesForDay(selectedDate);
      setSelectedDayTrades(dayData?.trades || []);
    }
  };

  const handleEditTrade = (trade: Trade, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingTrade(trade);
    setNewTradeDialogOpen(true);
  };

  const handleDeleteTrade = async (tradeId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (!confirm('Tem certeza que deseja excluir esta operação?')) {
      return;
    }

    try {
      await api.delete(`/trades?id=${tradeId}`);
      toast.success('Operação excluída com sucesso');
      await handleTradeUpdated();
    } catch (error) {
      console.error('Erro ao excluir operação:', error);
      toast.error('Erro ao excluir operação');
    }
  };

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const formatValue = (value: number) => {
    if (hideValues) return '***';
    return `$${Math.abs(value).toFixed(2)}`;
  };

  const monthName = currentDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  const days = getDaysInMonth();
  const weekSummaries = getWeekSummaries();

  return (
    <DashboardLayout>
      <div className="flex-1 space-y-6 p-8">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">Calendário de Operações</h1>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Backup Manual
            </Button>
            <Button variant="outline" size="sm">
              <RotateCcw className="h-4 w-4 mr-2" />
              Restaurar Backup
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setHideValues(!hideValues)}
            >
              <EyeOff className="h-4 w-4 mr-2" />
              {hideValues ? 'Mostrar' : 'Ocultar'} valores
            </Button>
            <Button size="sm" onClick={handleNewTrade}>
              <Plus className="h-4 w-4 mr-2" />
              Nova Operação
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-[1fr_400px] gap-6">
          <div className="space-y-6">
            <TradeScreenshotExport tradeId={0}>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-xl font-semibold">Resumo do Mês</CardTitle>
                  <div className={cn(
                    "px-3 py-1 rounded-full text-sm font-medium",
                    monthStats?.status === 'positive' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 
                    monthStats?.status === 'negative' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' : 
                    'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
                  )}>
                    {monthStats?.status === 'positive' ? 'Positivo' : monthStats?.status === 'negative' ? 'Negativo' : 'Neutro'}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-5 gap-6">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <BarChart3 className="h-4 w-4" />
                        <span className="text-sm">Total de Operações</span>
                      </div>
                      <p className="text-3xl font-bold">{monthStats?.totalTrades || 0}</p>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Target className="h-4 w-4" />
                        <span className="text-sm">Taxa de Acerto</span>
                      </div>
                      <p className="text-3xl font-bold">{monthStats?.winRate.toFixed(0) || 0}%</p>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <TrendingUp className="h-4 w-4" />
                        <span className="text-sm">Resultado Total</span>
                      </div>
                      <p className={cn(
                        "text-3xl font-bold",
                        (monthStats?.totalResult || 0) > 0 ? "text-green-500" : "text-red-500"
                      )}>
                        {formatValue(monthStats?.totalResult || 0)}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Activity className="h-4 w-4" />
                        <span className="text-sm">Risco Retorno</span>
                      </div>
                      <p className="text-3xl font-bold">+{monthStats?.riskReturn.toFixed(2) || 0}</p>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <DollarSign className="h-4 w-4" />
                        <span className="text-sm">Média por Operação</span>
                      </div>
                      <p className="text-3xl font-bold">{formatValue(monthStats?.avgPerTrade || 0)}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-6 mt-6 pt-6 border-t">
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full bg-green-500"></div>
                      <span className="text-sm">Wins: {monthStats?.wins || 0}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full bg-red-500"></div>
                      <span className="text-sm">Losses: {monthStats?.losses || 0}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full bg-gray-500"></div>
                      <span className="text-sm">Breakeven: {monthStats?.breakeven || 0}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TradeScreenshotExport>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <Button variant="ghost" size="icon" onClick={previousMonth}>
                    <ChevronLeft className="h-5 w-5" />
                  </Button>
                  <h2 className="text-xl font-semibold capitalize">{monthName}</h2>
                  <Button variant="ghost" size="icon" onClick={nextMonth}>
                    <ChevronRight className="h-5 w-5" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-8 gap-2">
                  {['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB', 'RESUMO'].map(day => (
                    <div key={day} className="text-center text-sm font-medium text-muted-foreground py-2">
                      {day}
                    </div>
                  ))}

                  {days.map((day, index) => {
                    const dayData = getTradesForDay(day);
                    const isToday = day && day.toDateString() === new Date().toDateString();
                    const weekIndex = Math.floor(index / 7);
                    const isLastDayOfWeek = (index + 1) % 7 === 0;
                    const isSelected = selectedDate && day && day.toDateString() === selectedDate.toDateString();

                    return (
                      <div key={`day-${index}`} className="contents">
                        <button
                          onClick={() => handleDayClick(day)}
                          disabled={!day}
                          className={cn(
                            "min-h-[100px] p-2 rounded-lg text-left transition-colors",
                            !day && "bg-transparent cursor-not-allowed",
                            day && "hover:bg-accent cursor-pointer border",
                            isToday && "border-primary border-2",
                            isSelected && "bg-primary/10 border-primary",
                            dayData && "bg-accent/50"
                          )}
                        >
                          {day && (
                            <>
                              <div className="text-sm font-medium mb-2">{day.getDate()}</div>
                              {dayData && (
                                <div className="space-y-1">
                                  <div className={cn(
                                    "text-xs font-semibold",
                                    dayData.totalResult > 0 ? "text-green-500" : "text-red-500"
                                  )}>
                                    {hideValues ? '***' : `${dayData.totalResult > 0 ? '+' : ''}$${dayData.totalResult.toFixed(2)}`}
                                  </div>
                                  <div className="text-xs text-muted-foreground">
                                    RR: +{(dayData.totalResult / 100).toFixed(2)}
                                  </div>
                                  <div className="text-xs text-muted-foreground">
                                    {dayData.tradeCount} trade{dayData.tradeCount > 1 ? 's' : ''}
                                  </div>
                                </div>
                              )}
                            </>
                          )}
                        </button>

                        {isLastDayOfWeek && weekSummaries[weekIndex] && (
                          <div className="min-h-[100px] p-3 bg-muted/30 rounded-lg flex flex-col justify-center">
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-medium">• S{weekSummaries[weekIndex].weekNumber}</span>
                                <span className={cn(
                                  "text-sm font-semibold",
                                  weekSummaries[weekIndex].totalResult > 0 ? "text-green-500" : 
                                  weekSummaries[weekIndex].totalResult < 0 ? "text-red-500" : "text-gray-500"
                                )}>
                                  {formatValue(weekSummaries[weekIndex].totalResult)}
                                </span>
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {weekSummaries[weekIndex].tradeCount}d
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="h-fit sticky top-6">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">
                  {selectedDate ? (
                    selectedDate.toLocaleDateString('pt-BR', { 
                      day: '2-digit', 
                      month: 'long', 
                      year: 'numeric' 
                    })
                  ) : (
                    'Selecione um dia'
                  )}
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              {selectedDate ? (
                <div className="space-y-4">
                  {selectedDayTrades.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                      <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                      <p className="text-muted-foreground text-sm">
                        Nenhuma operação neste dia
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {selectedDayTrades.map((trade) => (
                        <Card key={trade.id} className="cursor-pointer hover:bg-accent/50 transition-colors" onClick={() => {
                          setEditingTrade(trade);
                          setNewTradeDialogOpen(true);
                        }}>
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between mb-3">
                              <span className="font-semibold text-lg">{trade.asset_symbol || `Asset ${trade.asset_id}`}</span>
                              <div className="flex items-center gap-2">
                                <span className={cn(
                                  "font-semibold",
                                  (trade.profit_loss || 0) > 0 ? "text-green-500" : "text-red-500"
                                )}>
                                  {(trade.profit_loss || 0) > 0 ? '● Win' : '● Loss'}
                                </span>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8"
                                  onClick={(e) => handleEditTrade(trade, e)}
                                >
                                  <Pencil className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 text-destructive hover:text-destructive"
                                  onClick={(e) => handleDeleteTrade(trade.id, e)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                            
                            {trade.screenshot_url && (
                              <div className="mb-3 rounded-lg overflow-hidden bg-muted">
                                <img
                                  src={trade.screenshot_url}
                                  alt={`Screenshot ${trade.asset_symbol}`}
                                  className="w-full h-48 object-contain"
                                />
                              </div>
                            )}
                            
                            <div className="space-y-1 text-sm text-muted-foreground">
                              <div className="flex justify-between">
                                <span>Tipo:</span>
                                <span className="font-medium">{trade.trade_type === 'long' ? 'Compra' : 'Venda'}</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Entrada:</span>
                                <span className="font-medium">${trade.entry_price}</span>
                              </div>
                              {trade.exit_price && (
                                <div className="flex justify-between">
                                  <span>Saída:</span>
                                  <span className="font-medium">${trade.exit_price}</span>
                                </div>
                              )}
                              <div className="flex justify-between">
                                <span>Resultado:</span>
                                <span className={cn(
                                  "font-semibold",
                                  (trade.profit_loss || 0) > 0 ? "text-green-500" : "text-red-500"
                                )}>
                                  {hideValues ? '***' : `$${(trade.profit_loss || 0).toFixed(2)}`}
                                </span>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground text-sm">
                    Selecione um dia no calendário para ver as operações
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <NewTradeDialog
        open={newTradeDialogOpen}
        onOpenChange={setNewTradeDialogOpen}
        onTradeCreated={handleTradeUpdated}
        editingTrade={editingTrade}
      />
    </DashboardLayout>
  );
}
