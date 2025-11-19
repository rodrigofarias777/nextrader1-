
'use client';

import { useEffect, useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { api } from '@/lib/api-client';
import { TraderProfile } from '@/types/trading';
import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import { User, DollarSign, Shield } from 'lucide-react';

export default function ProfilePage() {
  const [profile, setProfile] = useState<TraderProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const { register, handleSubmit, reset } = useForm();

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const data = await api.get<TraderProfile>('/trader-profile');
      setProfile(data);
      reset(data);
    } catch (error) {
      toast.error('Erro ao carregar perfil');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: any) => {
    try {
      await api.put('/trader-profile', data);
      toast.success('Perfil atualizado com sucesso!');
      fetchProfile();
    } catch (error: any) {
      toast.error(error.errorMessage || 'Erro ao atualizar perfil');
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-full">
          <p className="text-muted-foreground">Carregando perfil...</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold">Perfil do Trader</h2>
          <p className="text-muted-foreground">Gerencie suas informações e configurações</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Informações Pessoais
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="full_name">Nome Completo</Label>
                <Input {...register('full_name')} placeholder="Seu nome completo" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio">Bio</Label>
                <Textarea {...register('bio')} rows={3} placeholder="Conte um pouco sobre você..." />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Gestão de Capital
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="initial_capital">Capital Inicial</Label>
                  <Input type="number" step="0.01" {...register('initial_capital')} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="current_capital">Capital Atual</Label>
                  <Input type="number" step="0.01" {...register('current_capital')} />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Gestão de Risco
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="risk_percentage">Risco por Operação (%)</Label>
                  <Input type="number" step="0.01" {...register('risk_percentage')} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="max_daily_loss">Perda Máxima Diária</Label>
                  <Input type="number" step="0.01" {...register('max_daily_loss')} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="max_weekly_loss">Perda Máxima Semanal</Label>
                  <Input type="number" step="0.01" {...register('max_weekly_loss')} />
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button type="submit">Salvar Alterações</Button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
