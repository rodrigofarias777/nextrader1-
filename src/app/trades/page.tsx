
'use client';

import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api-client';
import { Trade, Asset } from '@/types/trading';
import { Plus, Edit, Trash2, TrendingUp, TrendingDown } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';

export default function TradesPage() {
  const [trades, setTrades] = useState<Trade[]>([]);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTrade, setEditingTrade] = useState<Trade | null>(null);
  const { register, handleSubmit, reset, setValue, watch } = useForm();

  useEffect(() => {
    fetchTrades();
    fetchAssets();
  }, []);

  const fetchTrades = async () => {
    try {
      setLoading(true);
      const data = await api.get<Trade[]>('/trades');
      setTrades(data);
    } catch (error) {
      toast.error('Erro ao carregar trades');
    } finally {
      setLoading(false);
    }
  };

  const fetchAssets = async () => {
    try {
      const data = await api.get<Asset[]>('/assets');
      setAssets(data);
    } catch (error) {
      console.error('Erro ao carregar ativos:', error);
    }
  };

  const onSubmit = async (data: any) => {
    try {
      if (editingTrade) {
        await api.put(`/trades?id=${editingTrade.id}`, data);
        toast.success('Trade atualizado com sucesso!');
      } else {
        await api.post('/trades', data);
        toast.success('Trade criado com sucesso!');
      }
      setDialogOpen(false);
      reset();
      setEditingTrade(null);
      fetchTrades();
    } catch (error: any) {
      toast.error(error.errorMessage || 'Erro ao salvar trade');
    }
  };

  const handleEdit = (trade: Trade) => {
    setEditingTrade(trade);
    setValue('asset_id', trade.asset_id);
    setValue('trade_type', trade.trade_type);
    setValue('quantity', trade.quantity);
    setValue('entry_price', trade.entry_price);
    setValue('exit_price', trade.exit_price);
    setValue('stop_loss', trade.stop_loss);
    setValue('take_profit', trade.take_profit);
    setValue('entry_date', trade.entry_date?.split('T')[0]);
    setValue('exit_date', trade.exit_date?.split('T')[0]);
    setValue('status', trade.status);
    setValue('commission', trade.commission);
    setValue('fees', trade.fees);
    setValue('notes', trade.notes);
    setDialogOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Tem certeza que deseja excluir este trade?')) return;
    
    try {
      await api.delete(`/trades?id=${id}`);
      toast.success('Trade excluído com sucesso!');
      fetchTrades();
    } catch (error: any) {
      toast.error(error.errorMessage || 'Erro ao excluir trade');
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('pt-BR');
  };

  const getAssetName = (assetId: number) => {
    const asset = assets.find(a => a.id === assetId);
    return asset ? `${asset.symbol} - ${asset.name}` : 'Desconhecido';
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold">Meus Trades</h2>
            <p className="text-muted-foreground">Gerencie suas operações</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={(open) => {
            setDialogOpen(open);
            if (!open) {
              reset();
              setEditingTrade(null);
            }
          }}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Novo Trade
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editingTrade ? 'Editar Trade' : 'Novo Trade'}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="asset_id">Ativo</Label>
                    <Select onValueChange={(value) => setValue('asset_id', parseInt(value))} defaultValue={editingTrade?.asset_id?.toString()}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o ativo" />
                      </SelectTrigger>
                      <SelectContent>
                        {assets.map((asset) => (
                          <SelectItem key={asset.id} value={asset.id.toString()}>
                            {asset.symbol} - {asset.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="trade_type">Tipo</Label>
                    <Select onValueChange={(value) => setValue('trade_type', value)} defaultValue={editingTrade?.trade_type}>
                      <SelectTrigger>
                        <SelectValue placeholder="Tipo de operação" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="long">Compra (Long)</SelectItem>
                        <SelectItem value="short">Venda (Short)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="quantity">Quantidade</Label>
                    <Input type="number" step="0.0001" {...register('quantity', { required: true })} />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="entry_price">Preço de Entrada</Label>
                    <Input type="number" step="0.01" {...register('entry_price', { required: true })} />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="exit_price">Preço de Saída</Label>
                    <Input type="number" step="0.01" {...register('exit_price')} />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="stop_loss">Stop Loss</Label>
                    <Input type="number" step="0.01" {...register('stop_loss')} />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="take_profit">Take Profit</Label>
                    <Input type="number" step="0.01" {...register('take_profit')} />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="entry_date">Data de Entrada</Label>
                    <Input type="date" {...register('entry_date', { required: true })} />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="exit_date">Data de Saída</Label>
                    <Input type="date" {...register('exit_date')} />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="status">Status</Label>
                    <Select onValueChange={(value) => setValue('status', value)} defaultValue={editingTrade?.status || 'open'}>
                      <SelectTrigger>
                        <SelectValue placeholder="Status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="open">Aberto</SelectItem>
                        <SelectItem value="closed">Fechado</SelectItem>
                        <SelectItem value="cancelled">Cancelado</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="commission">Comissão</Label>
                    <Input type="number" step="0.01" {...register('commission')} defaultValue="0" />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="fees">Taxas</Label>
                    <Input type="number" step="0.01" {...register('fees')} defaultValue="0" />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes">Observações</Label>
                  <Textarea {...register('notes')} rows={3} />
                </div>

                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                    Cancelar
                  </Button>
                  <Button type="submit">
                    {editingTrade ? 'Atualizar' : 'Criar'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Lista de Trades</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-center text-muted-foreground">Carregando...</p>
            ) : trades.length === 0 ? (
              <p className="text-center text-muted-foreground">Nenhum trade encontrado. Crie seu primeiro trade!</p>
            ) : (
              <div className="space-y-4">
                {trades.map((trade) => (
                  <div key={trade.id} className="flex items-center justify-between rounded-lg border p-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold">{getAssetName(trade.asset_id)}</h3>
                        <span className={`text-xs px-2 py-1 rounded ${trade.trade_type === 'long' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'}`}>
                          {trade.trade_type === 'long' ? 'LONG' : 'SHORT'}
                        </span>
                        <span className={`text-xs px-2 py-1 rounded ${trade.status === 'open' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' : trade.status === 'closed' ? 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200' : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'}`}>
                          {trade.status === 'open' ? 'ABERTO' : trade.status === 'closed' ? 'FECHADO' : 'CANCELADO'}
                        </span>
                      </div>
                      <div className="mt-2 grid grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Entrada</p>
                          <p className="font-medium">{formatCurrency(trade.entry_price)}</p>
                        </div>
                        {trade.exit_price && (
                          <div>
                            <p className="text-muted-foreground">Saída</p>
                            <p className="font-medium">{formatCurrency(trade.exit_price)}</p>
                          </div>
                        )}
                        <div>
                          <p className="text-muted-foreground">Quantidade</p>
                          <p className="font-medium">{trade.quantity}</p>
                        </div>
                        {trade.profit_loss !== null && trade.profit_loss !== undefined && (
                          <div>
                            <p className="text-muted-foreground">P&L</p>
                            <p className={`font-medium flex items-center gap-1 ${trade.profit_loss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                              {trade.profit_loss >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                              {formatCurrency(trade.profit_loss)}
                            </p>
                          </div>
                        )}
                      </div>
                      <div className="mt-2 text-xs text-muted-foreground">
                        Entrada: {formatDate(trade.entry_date)}
                        {trade.exit_date && ` • Saída: ${formatDate(trade.exit_date)}`}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="icon" onClick={() => handleEdit(trade)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="destructive" size="icon" onClick={() => handleDelete(trade.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
