
'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useAuth } from './AuthProvider';
import { Loader2 } from 'lucide-react';
import { api, ApiError } from '@/lib/api-client';
import { z } from 'zod';

const credentialsSchema = z.object({
  email: z.string().email('Por favor, insira um endereço de email válido'),
  password: z
    .string()
    .min(6, 'A senha deve ter pelo menos 6 caracteres'),
});

type CredentialsFormData = z.infer<typeof credentialsSchema>;

interface RegisterFormProps {
  onSuccess?: () => void;
  onSwitchToLogin?: () => void;
}

export function RegisterForm({
  onSuccess,
  onSwitchToLogin,
}: RegisterFormProps) {
  const { register: registerUser } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const credentialsForm = useForm<CredentialsFormData>({
    resolver: zodResolver(credentialsSchema),
  });

  const handleCredentialsSubmit = async (data: CredentialsFormData) => {
    try {
      setIsLoading(true);
      setError(null);

      await registerUser(data.email, data.password);
      onSuccess?.();
    } catch (err: any) {
      if (err instanceof ApiError) {
        setError(err.errorMessage);
      } else {
        setError('Falha no cadastro. Tente novamente mais tarde');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className='sm:rounded-lg sm:border sm:bg-card sm:text-card-foreground sm:shadow-sm w-full max-w-md mx-auto px-4 sm:px-0'>
      <div className='flex flex-col items-center justify-center gap-[10px] py-[20px] px-4 sm:px-6'>
        <div className='text-center text-xl sm:text-2xl font-semibold'>
          Criar conta
        </div>
      </div>
      <div className='p-4 sm:p-6 pt-0'>
        {error && (
          <Alert variant='destructive' className='mb-4'>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <form
          onSubmit={credentialsForm.handleSubmit(handleCredentialsSubmit)}
          className='space-y-4'
        >
          <div className='space-y-2'>
            <label className='block text-sm font-medium'>Email</label>
            <Input
              id='email'
              type='email'
              placeholder='seu@email.com'
              {...credentialsForm.register('email')}
              disabled={isLoading}
              className='h-12 text-base'
            />
            {credentialsForm.formState.errors.email && (
              <p className='text-xs sm:text-sm text-red-500'>
                {credentialsForm.formState.errors.email.message}
              </p>
            )}
          </div>

          <div className='space-y-2'>
            <label className='block text-sm font-medium'>Senha</label>
            <Input
              id='password'
              type='password'
              placeholder='••••••••'
              {...credentialsForm.register('password')}
              disabled={isLoading}
              className='h-12 text-base'
            />
            {credentialsForm.formState.errors.password && (
              <p className='text-xs sm:text-sm text-red-500'>
                {credentialsForm.formState.errors.password.message}
              </p>
            )}
          </div>

          <Button
            type='submit'
            className='w-full my-[10px] h-12 text-base font-medium'
            disabled={isLoading}
          >
            {isLoading && <Loader2 className='mr-2 h-4 w-4 animate-spin' />}
            Criar Conta
          </Button>

          {onSwitchToLogin && (
            <div className='text-center text-xs sm:text-sm flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2'>
              <span className='text-muted-foreground'>
                Já tem uma conta?
              </span>
              <button
                type='button'
                onClick={onSwitchToLogin}
                className='cursor-pointer hover:underline font-medium'
                disabled={isLoading}
              >
                Faça login agora
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
