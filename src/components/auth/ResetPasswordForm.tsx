
"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Loader2, ArrowLeft } from "lucide-react";
import { api } from "@/lib/api-client";

const emailSchema = z.object({
  email: z.string().email("Por favor, insira um endereço de email válido"),
});

const resetPasswordSchema = z
  .object({
    passcode: z
      .string()
      .min(6, "Por favor, insira um código de verificação de 6 dígitos")
      .max(6, "O código de verificação deve ter seis dígitos"),
    password: z
      .string()
      .min(6, "A senha deve ter pelo menos seis caracteres"),
    confirmPassword: z.string().min(6, "Por favor, confirme sua senha"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "As senhas não correspondem",
    path: ["confirmPassword"],
  });

type EmailFormData = z.infer<typeof emailSchema>;
type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;

interface ResetPasswordFormProps {
  onBack?: () => void;
  onSuccess?: () => void;
}

export function ResetPasswordForm({
  onBack,
  onSuccess,
}: ResetPasswordFormProps) {
  const [currentStep, setCurrentStep] = useState<1 | 2>(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string>("");
  const [resendCooldown, setResendCooldown] = useState(0);

  const emailForm = useForm<EmailFormData>({
    resolver: zodResolver(emailSchema),
  });

  const resetForm = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
  });

  const sendVerificationCode = async (email: string) => {
    try {
      setIsLoading(true);
      setError(null);

      const { data: response } = await api.post("/auth/send-verification", {
        email: email,
        type: "reset-password",
      });

      if (response) {
        return true;
      } else {
        setError(
          response.errorMessage ||
            "Falha ao enviar código de verificação. Tente novamente mais tarde"
        );
        return false;
      }
    } catch (err: any) {
      setError(
        err.errorMessage ||
          "Falha ao enviar código de verificação. Tente novamente mais tarde"
      );
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailSubmit = async (data: EmailFormData) => {
    const success = await sendVerificationCode(data.email);
    if (success) {
      setUserEmail(data.email);
      setCurrentStep(2);
      setResendCooldown(60);

      const timer = setInterval(() => {
        setResendCooldown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
  };

  const handleResetSubmit = async (data: ResetPasswordFormData) => {
    try {
      setIsLoading(true);
      setError(null);

      const { data: response } = await api.post("/auth/reset-password", {
        email: userEmail,
        passcode: data.passcode,
        password: data.password,
      });

      if (response) {
        onSuccess?.();
      } else {
        setError(
          response.errorMessage ||
            "Falha ao redefinir senha. Tente novamente mais tarde"
        );
      }
    } catch (err: any) {
      setError(
        err.errorMessage || "Falha ao redefinir senha. Tente novamente mais tarde"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (resendCooldown > 0) return;

    const success = await sendVerificationCode(userEmail);
    if (success) {
      setResendCooldown(60);
      const timer = setInterval(() => {
        setResendCooldown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
  };

  const goBackToEmail = () => {
    setCurrentStep(1);
    setError(null);
    resetForm.reset();
  };

  return (
    <div className="sm:rounded-lg sm:border sm:bg-card sm:text-card-foreground sm:shadow-sm w-full max-w-md mx-auto px-4 sm:px-0">
      <div className="flex flex-col items-center justify-center gap-[10px] py-[20px] px-4 sm:px-6">
        <div className="flex items-center gap-2">
          {currentStep === 2 && (
            <button
              type="button"
              onClick={goBackToEmail}
              className="p-[5px] hover:bg-gray-100 dark:hover:bg-gray-800 rounded cursor-pointer"
              disabled={isLoading}
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
          )}
          <div className="text-center text-xl sm:text-2xl font-semibold">
            {currentStep === 1 ? "Redefinir Senha" : "Nova Senha"}
          </div>
        </div>
        <div className="text-center text-xs sm:text-sm text-muted-foreground">
          Redefina sua senha e proteja sua conta
        </div>
      </div>
      <div className="p-4 sm:p-6 pt-0">
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {currentStep === 1 && (
          <form
            onSubmit={emailForm.handleSubmit(handleEmailSubmit)}
            className="space-y-4"
          >
            <div className="space-y-2">
              <label className="block text-sm font-medium">Email</label>
              <Input
                id="email"
                type="email"
                placeholder="seu@email.com"
                {...emailForm.register("email")}
                disabled={isLoading}
                className="h-12 text-base"
              />
              {emailForm.formState.errors.email && (
                <p className="text-xs sm:text-sm text-red-500">
                  {emailForm.formState.errors.email.message}
                </p>
              )}
            </div>

            <Button
              type="submit"
              className="w-full my-[10px] h-12 text-base font-medium"
              disabled={isLoading}
            >
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Enviar Código de Verificação
            </Button>

            {onBack && (
              <div className="text-center">
                <button
                  type="button"
                  onClick={onBack}
                  className="text-xs sm:text-sm text-muted-foreground hover:underline cursor-pointer"
                  disabled={isLoading}
                >
                  Voltar para Login
                </button>
              </div>
            )}
          </form>
        )}

        {currentStep === 2 && (
          <div className="space-y-4">
            <div className="text-center text-xs sm:text-sm text-muted-foreground mb-6">
              Enviamos um código de verificação para{" "}
              <span className="font-medium block sm:inline">{userEmail}</span>
            </div>

            <form
              onSubmit={resetForm.handleSubmit(handleResetSubmit)}
              className="space-y-4"
            >
              <div className="space-y-2">
                <div className="flex justify-center">
                  <InputOTP
                    maxLength={6}
                    disabled={isLoading}
                    value={resetForm.watch("passcode") || ""}
                    onChange={(value) => resetForm.setValue("passcode", value)}
                  >
                    <InputOTPGroup className="gap-2">
                      <InputOTPSlot
                        index={0}
                        className="rounded-md border border-input h-12 w-10 sm:h-14 sm:w-12 text-lg"
                      />
                      <InputOTPSlot
                        index={1}
                        className="rounded-md border border-input h-12 w-10 sm:h-14 sm:w-12 text-lg"
                      />
                      <InputOTPSlot
                        index={2}
                        className="rounded-md border border-input h-12 w-10 sm:h-14 sm:w-12 text-lg"
                      />
                      <InputOTPSlot
                        index={3}
                        className="rounded-md border border-input h-12 w-10 sm:h-14 sm:w-12 text-lg"
                      />
                      <InputOTPSlot
                        index={4}
                        className="rounded-md border border-input h-12 w-10 sm:h-14 sm:w-12 text-lg"
                      />
                      <InputOTPSlot
                        index={5}
                        className="rounded-md border border-input h-12 w-10 sm:h-14 sm:w-12 text-lg"
                      />
                    </InputOTPGroup>
                  </InputOTP>
                </div>
                <div className="text-center text-xs sm:text-sm text-muted-foreground">
                  Insira o código de verificação enviado para seu email
                </div>
                {resetForm.formState.errors.passcode && (
                  <p className="text-xs sm:text-sm text-red-500 text-center">
                    {resetForm.formState.errors.passcode.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium">Nova Senha</label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  {...resetForm.register("password")}
                  disabled={isLoading}
                  className="h-12 text-base"
                />
                {resetForm.formState.errors.password && (
                  <p className="text-xs sm:text-sm text-red-500">
                    {resetForm.formState.errors.password.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium">
                  Confirmar Senha
                </label>
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="••••••••"
                  {...resetForm.register("confirmPassword")}
                  disabled={isLoading}
                  className="h-12 text-base"
                />
                {resetForm.formState.errors.confirmPassword && (
                  <p className="text-xs sm:text-sm text-red-500">
                    {resetForm.formState.errors.confirmPassword.message}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                className="w-full my-[10px] h-12 text-base font-medium"
                disabled={isLoading}
              >
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Redefinir Senha
              </Button>

              <div className="text-center text-xs sm:text-sm">
                <span className="text-muted-foreground">
                  Não recebeu o código?{" "}
                </span>
                <button
                  type="button"
                  onClick={handleResendCode}
                  className="cursor-pointer hover:underline font-medium"
                  disabled={isLoading || resendCooldown > 0}
                >
                  {resendCooldown > 0
                    ? `Reenviar código (${resendCooldown}s)`
                    : "Reenviar código"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
