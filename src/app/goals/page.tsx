
'use client';

import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api-client';
import { Goal } from '@/types/trading';
import { Plus, Edit, Trash2, Target } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';

export default function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const { register, handleSubmit, reset, setValue } = useForm();

  useEffect(() => {
    fetchGoals();
  }, []);

  const fetchGoals = async () => {
    try {
      setLoading(true);
      const data = await api.get<Goal[]>('/goals');
      setGoals(data);
    } catch (error) {
      toast.error('Erro ao carregar metas');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: any) => {
    try {
      if (editingGoal) {
        await api.put(`/goals?id=${editingGoal.id}`, data);
        toast.success('Meta atualizada com sucesso!');
      } else {
        await api.post('/goals', data);
        toast.success('Meta criada com sucesso!');
      }
      setDialogOpen(false);
      reset();
      setEditingGoal(null);
      fetchGoals();
    } catch (error: any) {
      toast.error(error.errorMessage || 'Erro ao salvar meta');
    }
  };

  const handleEdit = (goal: Goal) => {
    setEditingGoal(goal);
    setValue('title', goal.title);
    setValue('description', goal.description);
    setValue('goal_type', goal.goal_type);
    setValue('target_value', goal.target_value);
    setValue('current_value', goal.current_value);
    setValue('period_type', goal.period_type);
    setValue('start_date', goal.start_date?.split('T')[0]);
    setValue('end_date', goal.end_date?.split('T')[0]);
    setValue('status', goal.status);
    setDialogOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Tem certeza que deseja excluir esta meta?')) return;
    
    try {
      await api.delete(`/goals?id=${id}`);
      toast.success('Meta excluída com sucesso!');
      fetchGoals();
    } catch (error: any) {
      toast.error(error.errorMessage || 'Erro ao excluir meta');
    }
  };

  const getProgressPercentage = (current: number, target: number) => {
    return Math.min((current / target) * 100, 100);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('pt-BR');
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold">Metas</h2>
            <p className="text-muted-foreground">Defina e acompanhe seus objetivos</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={(open) => {
            setDialogOpen(open);
            if (!open) {
              reset();
              setEditingGoal(null);
            }
          }}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Nova Meta
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>{editingGoal ? 'Editar Meta' : 'Nova Meta'}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Título</Label>
                  <Input {...register('title', { required: true })} placeholder="Ex: Lucro mensal de R$ 5.000" />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Descrição</Label>
                  <Textarea {...register('description')} rows={2} placeholder="Descreva sua meta..." />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="goal_type">Tipo de Meta</Label>
                    <Select onValueChange={(value) => setValue('goal_type', value)} defaultValue={editingGoal?.goal_type}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o tipo" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="profit">Lucro</SelectItem>
                        <SelectItem value="win_rate">Win Rate</SelectItem>
                        <SelectItem value="trades_count">Número de Trades</SelectItem>
                        <SelectItem value="consistency">Consistência</SelectItem>
                        <SelectItem value="custom">Personalizada</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="period_type">Período</Label>
                    <Select onValueChange={(value) => setValue('period_type', value)} defaultValue={editingGoal?.period_type}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o período" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="daily">Diário</SelectItem>
                        <SelectItem value="weekly">Semanal</SelectItem>
                        <SelectItem value="monthly">Mensal</SelectItem>
                        <SelectItem value="quarterly">Trimestral</SelectItem>
                        <SelectItem value="yearly">Anual</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="target_value">Valor Alvo</Label>
                    <Input type="number" step="0.01" {...register('target_value', { required: true })} />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="current_value">Valor Atual</Label>
                    <Input type="number" step="0.01" {...register('current_value')} defaultValue="0" />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="start_date">Data de Início</Label>
                    <Input type="date" {...register('start_date', { required: true })} />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="end_date">Data de Término</Label>
                    <Input type="date" {...register('end_date', { required: true })} />
                  </div>
                </div>

                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                    Cancelar
                  </Button>
                  <Button type="submit">
                    {editingGoal ? 'Atualizar' : 'Criar'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {loading ? (
            <p className="col-span-2 text-center text-muted-foreground">Carregando...</p>
          ) : goals.length === 0 ? (
            <p className="col-span-2 text-center text-muted-foreground">Nenhuma meta encontrada. Crie sua primeira meta!</p>
          ) : (
            goals.map((goal) => {
              const progress = getProgressPercentage(goal.current_value, goal.target_value);
              const isCompleted = goal.status === 'completed';
              const isFailed = goal.status === 'failed';
              
              return (
                <Card key={goal.id} className={isCompleted ? 'border-green-500' : isFailed ? 'border-red-500' : ''}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="flex items-center gap-2">
                          <Target className="h-5 w-5" />
                          {goal.title}
                        </CardTitle>
                        {goal.description && (
                          <p className="mt-1 text-sm text-muted-foreground">{goal.description}</p>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="icon" onClick={() => handleEdit(goal)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="destructive" size="icon" onClick={() => handleDelete(goal.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <div className="mb-2 flex justify-between text-sm">
                        <span className="text-muted-foreground">Progresso</span>
                        <span className="font-medium">{progress.toFixed(1)}%</span>
                      </div>
                      <Progress value={progress} className="h-2" />
                      <div className="mt-2 flex justify-between text-sm">
                        <span>Atual: {goal.current_value}</span>
                        <span>Meta: {goal.target_value}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-sm">
                      <div>
                        <p className="text-muted-foreground">Período</p>
                        <p className="font-medium capitalize">{goal.period_type}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Status</p>
                        <p className={`font-medium capitalize ${isCompleted ? 'text-green-600' : isFailed ? 'text-red-600' : 'text-blue-600'}`}>
                          {goal.status === 'active' ? 'Ativa' : goal.status === 'completed' ? 'Concluída' : goal.status === 'failed' ? 'Falhou' : 'Cancelada'}
                        </p>
                      </div>
                    </div>

                    <div className="text-xs text-muted-foreground">
                      {formatDate(goal.start_date)} - {formatDate(goal.end_date)}
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
