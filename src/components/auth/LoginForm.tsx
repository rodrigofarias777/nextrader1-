
'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useAuth } from './AuthProvider';
import { Loader2 } from 'lucide-react';
import { ApiError } from '@/lib/api-client';

const loginSchema = z.object({
  email: z.string().email('Por favor, insira um endereço de email válido'),
  password: z.string().min(1, 'Por favor, insira sua senha'),
});

type LoginFormData = z.infer<typeof loginSchema>;

interface LoginFormProps {
  onSuccess?: () => void;
  onSwitchToRegister?: () => void;
  onForgotPassword?: () => void;
}

export function LoginForm({
  onSuccess,
  onSwitchToRegister,
  onForgotPassword,
}: LoginFormProps) {
  const { login } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      setIsLoading(true);
      setError(null);
      await login(data.email, data.password);
      onSuccess?.();
    } catch (err: any) {
      if (err instanceof ApiError) {
        setError(err.errorMessage);
      } else {
        setError('Falha no login. Tente novamente mais tarde');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className='sm:rounded-lg sm:border sm:bg-card sm:text-card-foreground sm:shadow-sm w-full max-w-md mx-auto px-4 sm:px-0'>
      <div className='flex flex-col items-center justify-center gap-[10px] py-[20px] px-4 sm:px-6'>
        <div className='text-center text-xl sm:text-2xl font-semibold'>
          Bem-vindo de volta
        </div>
        <p className='text-xs sm:text-sm text-muted-foreground text-center'>
          Faça login para continuar
        </p>
      </div>
      <div className='p-4 sm:p-6 pt-0'>
        <form onSubmit={handleSubmit(onSubmit)} className='space-y-4'>
          {error && (
            <Alert variant='destructive'>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className='space-y-2'>
            <label className='block text-sm font-medium'>Email</label>
            <Input
              id='email'
              type='email'
              placeholder='seu@email.com'
              {...register('email')}
              disabled={isLoading}
              className='h-12 text-base'
            />
            {errors.email && (
              <p className='text-xs sm:text-sm text-red-500'>
                {errors.email.message}
              </p>
            )}
          </div>

          <div className='space-y-2'>
            <div className='flex items-center justify-between'>
              <label className='block text-sm font-medium'>Senha</label>
              {onForgotPassword && (
                <button
                  type='button'
                  onClick={onForgotPassword}
                  className='text-xs text-muted-foreground hover:underline cursor-pointer'
                  disabled={isLoading}
                >
                  Esqueceu a senha?
                </button>
              )}
            </div>
            <Input
              id='password'
              type='password'
              placeholder='••••••••'
              {...register('password')}
              disabled={isLoading}
              className='h-12 text-base'
            />
            {errors.password && (
              <p className='text-xs sm:text-sm text-red-500'>
                {errors.password.message}
              </p>
            )}
          </div>

          <Button
            type='submit'
            className='w-full my-[10px] h-12 text-base font-medium'
            disabled={isLoading}
          >
            {isLoading && <Loader2 className='mr-2 h-4 w-4 animate-spin' />}
            Entrar
          </Button>

          {onSwitchToRegister && (
            <div className='text-center text-xs sm:text-sm flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2'>
              <span className='text-muted-foreground'>
                Não tem uma conta?
              </span>
              <button
                type='button'
                onClick={onSwitchToRegister}
                className='cursor-pointer hover:underline font-medium'
                disabled={isLoading}
              >
                Cadastre-se agora
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
