
'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { api } from '@/lib/api-client';
import { toast } from 'sonner';
import { upload } from '@zoerai/integration';
import { Upload, X, Image as ImageIcon, Trash2, Edit } from 'lucide-react';
import { Trade } from '@/types/trading';

interface NewTradeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onTradeCreated: () => void;
  selectedDate?: Date;
  editingTrade?: Trade;
}

export default function NewTradeDialog({ 
  open, 
  onOpenChange, 
  onTradeCreated,
  selectedDate,
  editingTrade
}: NewTradeDialogProps) {
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedImage, setUploadedImage] = useState<{
    url: string;
    fileKey: string;
    fileName: string;
    id?: number;
  } | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);

  const [formData, setFormData] = useState({
    asset: '',
    trade_type: 'long',
    quantity: '',
    entry_date: selectedDate ? selectedDate.toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
    entry_price: '',
    exit_price: '',
    stop_loss: '',
    take_profit: '',
    status: 'closed',
    exit_date: '',
    commission: '0',
    fees: '0',
    notes: ''
  });

  useEffect(() => {
    if (editingTrade) {
      loadTradeForEdit(editingTrade);
    } else {
      setIsEditMode(false);
      resetForm();
    }
  }, [editingTrade, open]);

  const loadTradeForEdit = async (trade: Trade) => {
    setIsEditMode(true);
    
    let assetSymbol = trade.asset_symbol || '';
    
    if (!assetSymbol && trade.asset_id) {
      try {
        const asset = await api.get<any>(`/assets?id=${trade.asset_id}`);
        if (asset && asset.length > 0) {
          assetSymbol = asset[0].symbol;
        }
      } catch (error) {
        console.error('Error loading asset:', error);
      }
    }

    setFormData({
      asset: assetSymbol,
      trade_type: trade.trade_type,
      quantity: trade.quantity.toString(),
      entry_date: trade.entry_date.split('T')[0],
      entry_price: trade.entry_price.toString(),
      exit_price: trade.exit_price?.toString() || '',
      stop_loss: trade.stop_loss?.toString() || '',
      take_profit: trade.take_profit?.toString() || '',
      status: trade.status,
      exit_date: trade.exit_date?.split('T')[0] || '',
      commission: trade.commission.toString(),
      fees: trade.fees.toString(),
      notes: trade.notes || ''
    });

    loadTradeScreenshot(trade.id);
  };

  const loadTradeScreenshot = async (tradeId: number) => {
    try {
      const screenshots = await api.get<any[]>(`/trade-screenshots?id=${tradeId}`);
      if (screenshots && screenshots.length > 0) {
        const screenshot = screenshots[0];
        setUploadedImage({
          url: screenshot.file_url,
          fileKey: screenshot.file_key || '',
          fileName: screenshot.file_name || 'screenshot.png',
          id: screenshot.id
        });
      }
    } catch (error) {
      console.error('Error loading screenshot:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      asset: '',
      trade_type: 'long',
      quantity: '',
      entry_date: selectedDate ? selectedDate.toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      entry_price: '',
      exit_price: '',
      stop_loss: '',
      take_profit: '',
      status: 'closed',
      exit_date: '',
      commission: '0',
      fees: '0',
      notes: ''
    });
    setUploadedImage(null);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Formato de imagem inválido. Use JPG, PNG ou WEBP.');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('A imagem deve ter no máximo 5MB.');
      return;
    }

    try {
      setUploadProgress(0);
      
      const result = await upload.uploadWithPresignedUrl(file, {
        maxSize: 5 * 1024 * 1024,
        allowedExtensions: ['.jpg', '.jpeg', '.png', '.webp'],
        onProgress: (progress) => {
          setUploadProgress(progress);
        }
      });

      if (result.success && result.url && result.fileKey) {
        setUploadedImage({
          url: result.url,
          fileKey: result.fileKey,
          fileName: file.name
        });
        toast.success('Imagem carregada com sucesso!');
      } else {
        toast.error(result.error || 'Erro ao fazer upload da imagem');
      }
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Erro ao fazer upload da imagem');
    } finally {
      setUploadProgress(0);
    }
  };

  const handleRemoveImage = () => {
    setUploadedImage(null);
    toast.success('Imagem removida');
  };

  const handleDeleteAll = async () => {
    if (!editingTrade) return;

    if (!confirm('Tem certeza que deseja excluir esta operação, suas imagens e anotações?')) {
      return;
    }

    try {
      setLoading(true);

      if (uploadedImage?.id) {
        await api.delete(`/trade-screenshots?id=${uploadedImage.id}`);
      }

      await api.delete(`/trades?id=${editingTrade.id}`);

      toast.success('Operação excluída com sucesso!');
      onTradeCreated();
      onOpenChange(false);
      resetForm();
    } catch (error: any) {
      toast.error(error.message || 'Erro ao excluir operação');
    } finally {
      setLoading(false);
    }
  };

  const getOrCreateAsset = async (symbol: string): Promise<number> => {
    try {
      const existingAssets = await api.get<any[]>(`/assets?search=${symbol}`);
      
      if (existingAssets && existingAssets.length > 0) {
        const exactMatch = existingAssets.find((a: any) => a.symbol === symbol);
        if (exactMatch) {
          return exactMatch.id;
        }
      }

      const assetTypeMap: Record<string, string> = {
        'BTC': 'crypto',
        'ETH': 'crypto',
        'EUR': 'forex',
        'GBP': 'forex',
        'USD': 'forex',
        'JPY': 'forex',
        'AUD': 'forex',
        'CAD': 'forex',
        'CHF': 'forex',
        'NZD': 'forex',
      };

      let assetType = 'forex';
      for (const [key, type] of Object.entries(assetTypeMap)) {
        if (symbol.includes(key)) {
          assetType = type;
          break;
        }
      }

      const newAsset = await api.post<any>('/assets', {
        symbol: symbol,
        name: symbol,
        asset_type: assetType,
        is_active: true
      });

      return newAsset.id;
    } catch (error) {
      console.error('Error getting/creating asset:', error);
      throw new Error('Erro ao buscar ou criar ativo');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.asset || !formData.quantity || !formData.entry_price) {
      toast.error('Preencha todos os campos obrigatórios');
      return;
    }

    setLoading(true);

    try {
      const assetId = await getOrCreateAsset(formData.asset);

      const tradeData = {
        asset_id: assetId,
        trade_type: formData.trade_type,
        quantity: parseFloat(formData.quantity),
        entry_date: formData.entry_date,
        entry_price: parseFloat(formData.entry_price),
        exit_price: formData.exit_price ? parseFloat(formData.exit_price) : null,
        stop_loss: formData.stop_loss ? parseFloat(formData.stop_loss) : null,
        take_profit: formData.take_profit ? parseFloat(formData.take_profit) : null,
        status: formData.status,
        exit_date: formData.exit_date || null,
        commission: parseFloat(formData.commission),
        fees: parseFloat(formData.fees),
        notes: formData.notes || null
      };

      let trade;
      if (isEditMode && editingTrade) {
        trade = await api.put(`/trades?id=${editingTrade.id}`, tradeData);
        trade.id = editingTrade.id;
      } else {
        trade = await api.post('/trades', tradeData);
      }

      if (uploadedImage && trade.id && !uploadedImage.id) {
        await api.post('/trade-screenshots', {
          trade_id: trade.id,
          file_url: uploadedImage.url,
          file_name: uploadedImage.fileName,
          file_size: 0
        });
      }

      toast.success(isEditMode ? 'Operação atualizada com sucesso!' : 'Operação criada com sucesso!');
      onTradeCreated();
      onOpenChange(false);
      resetForm();
    } catch (error: any) {
      console.error('Error saving trade:', error);
      toast.error(error.message || 'Erro ao salvar operação');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditMode ? 'Editar Operação' : 'Nova Operação'}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Informações Básicas</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="asset">Ativo *</Label>
                <Input
                  id="asset"
                  placeholder="Ex: EURUSD, BTCUSD"
                  value={formData.asset}
                  onChange={(e) => setFormData({ ...formData, asset: e.target.value.toUpperCase() })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="trade_type">Tipo de Operação *</Label>
                <Select
                  value={formData.trade_type}
                  onValueChange={(value) => setFormData({ ...formData, trade_type: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="long">Compra (Long)</SelectItem>
                    <SelectItem value="short">Venda (Short)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="quantity">Quantidade *</Label>
                <Input
                  id="quantity"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2 relative">
                <div className="flex items-center justify-between">
                  <Label htmlFor="entry_date">Data de Entrada *</Label>
                  {isEditMode && (
                    <div className="flex gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={handleDeleteAll}
                      >
                        <Trash2 className="h-3 w-3 text-destructive" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                      >
                        <Edit className="h-3 w-3" />
                      </Button>
                    </div>
                  )}
                </div>
                <Input
                  id="entry_date"
                  type="date"
                  value={formData.entry_date}
                  onChange={(e) => setFormData({ ...formData, entry_date: e.target.value })}
                  required
                />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Preços</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="entry_price">Preço de Entrada *</Label>
                <Input
                  id="entry_price"
                  type="number"
                  step="0.00001"
                  placeholder="0.00"
                  value={formData.entry_price}
                  onChange={(e) => setFormData({ ...formData, entry_price: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="exit_price">Preço de Saída</Label>
                <Input
                  id="exit_price"
                  type="number"
                  step="0.00001"
                  placeholder="0.00"
                  value={formData.exit_price}
                  onChange={(e) => setFormData({ ...formData, exit_price: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="stop_loss">Stop Loss</Label>
                <Input
                  id="stop_loss"
                  type="number"
                  step="0.00001"
                  placeholder="0.00"
                  value={formData.stop_loss}
                  onChange={(e) => setFormData({ ...formData, stop_loss: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="take_profit">Take Profit</Label>
                <Input
                  id="take_profit"
                  type="number"
                  step="0.00001"
                  placeholder="0.00"
                  value={formData.take_profit}
                  onChange={(e) => setFormData({ ...formData, take_profit: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Status e Custos</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value) => setFormData({ ...formData, status: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="open">Aberta</SelectItem>
                    <SelectItem value="closed">Fechada</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="exit_date">Data de Saída</Label>
                <Input
                  id="exit_date"
                  type="date"
                  value={formData.exit_date}
                  onChange={(e) => setFormData({ ...formData, exit_date: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="commission">Comissão</Label>
                <Input
                  id="commission"
                  type="number"
                  step="0.01"
                  placeholder="0"
                  value={formData.commission}
                  onChange={(e) => setFormData({ ...formData, commission: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="fees">Taxas</Label>
                <Input
                  id="fees"
                  type="number"
                  step="0.01"
                  placeholder="0"
                  value={formData.fees}
                  onChange={(e) => setFormData({ ...formData, fees: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Screenshot da Operação</h3>
            
            {!uploadedImage ? (
              <div className="space-y-2">
                <Label htmlFor="screenshot" className="cursor-pointer">
                  <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 hover:border-muted-foreground/50 transition-colors">
                    <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground">
                      <Upload className="h-8 w-8" />
                      <p className="text-sm font-medium">Clique para fazer upload da imagem</p>
                      <p className="text-xs">JPG, PNG ou WEBP (máx. 5MB)</p>
                    </div>
                  </div>
                </Label>
                <Input
                  id="screenshot"
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                  onChange={handleImageUpload}
                  className="hidden"
                />
                
                {uploadProgress > 0 && uploadProgress < 100 && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span>Fazendo upload...</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div 
                        className="bg-primary h-2 rounded-full transition-all duration-300"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="relative border rounded-lg p-4">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute top-2 right-2 z-10"
                  onClick={handleRemoveImage}
                >
                  <X className="h-4 w-4" />
                </Button>
                
                <div className="flex items-start gap-4">
                  <div className="relative w-32 h-32 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                    <img
                      src={uploadedImage.url}
                      alt="Screenshot da operação"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <ImageIcon className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                      <p className="text-sm font-medium truncate">{uploadedImage.fileName}</p>
                    </div>
                    <p className="text-xs text-muted-foreground">Imagem carregada com sucesso</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Anotações</Label>
            <Textarea
              id="notes"
              placeholder="Adicione observações sobre esta operação..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={4}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Salvando...' : isEditMode ? 'Atualizar Operação' : 'Salvar Operação'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
