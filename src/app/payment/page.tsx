
"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Check, Loader2 } from "lucide-react";

interface PricingPlan {
  id: string;
  name: string;
  description: string;
  price: number;
  period: string;
  features: string[];
  popular?: boolean;
}

const pricingPlans: PricingPlan[] = [
  {
    id: "basic",
    name: "Básico",
    description: "Perfeito para começar",
    price: 29,
    period: "mês",
    features: [
      "Até 10 operações por mês",
      "Análise básica de trades",
      "Suporte por email",
      "Dashboard simples",
    ],
  },
  {
    id: "pro",
    name: "Profissional",
    description: "Mais recursos e análises",
    price: 79,
    period: "mês",
    features: [
      "Operações ilimitadas",
      "Análise avançada de trades",
      "Suporte prioritário",
      "Relatórios detalhados",
      "Integração com corretoras",
      "Alertas em tempo real",
    ],
    popular: true,
  },
  {
    id: "premium",
    name: "Premium",
    description: "Tudo incluído",
    price: 199,
    period: "mês",
    features: [
      "Tudo do Profissional",
      "IA para análise de padrões",
      "Consultoria mensal",
      "API customizada",
      "Suporte 24/7",
      "Backtest ilimitado",
    ],
  },
];

export default function PaymentPage() {
  const router = useRouter();
  const [selectedPlan, setSelectedPlan] = useState<string>("pro");
  const [isLoading, setIsLoading] = useState(false);

  const handleSelectPlan = async (planId: string) => {
    setSelectedPlan(planId);
    setIsLoading(true);

    // Simular processamento de pagamento
    setTimeout(() => {
      setIsLoading(false);
      // Redirecionar para dashboard após pagamento
      router.push("/dashboard");
    }, 2000);
  };

  const handleSkip = () => {
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 px-4 py-8 sm:py-12">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-3xl sm:text-4xl font-bold mb-4">
            Escolha seu plano
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Selecione o plano que melhor se adequa às suas necessidades de trading
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {pricingPlans.map((plan) => (
            <Card
              key={plan.id}
              className={`relative flex flex-col transition-all duration-300 ${
                plan.popular
                  ? "md:scale-105 border-primary shadow-lg"
                  : "hover:shadow-md"
              } ${selectedPlan === plan.id ? "ring-2 ring-primary" : ""}`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground px-4 py-1 rounded-full text-sm font-semibold">
                  Mais Popular
                </div>
              )}

              <CardHeader>
                <CardTitle className="text-2xl">{plan.name}</CardTitle>
                <CardDescription>{plan.description}</CardDescription>
              </CardHeader>

              <CardContent className="flex-1 flex flex-col">
                {/* Price */}
                <div className="mb-6">
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-bold">R$ {plan.price}</span>
                    <span className="text-muted-foreground">/{plan.period}</span>
                  </div>
                </div>

                {/* Features */}
                <div className="space-y-3 mb-8 flex-1">
                  {plan.features.map((feature, index) => (
                    <div key={index} className="flex items-start gap-3">
                      <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                      <span className="text-sm text-muted-foreground">
                        {feature}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Button */}
                <Button
                  onClick={() => handleSelectPlan(plan.id)}
                  disabled={isLoading && selectedPlan === plan.id}
                  variant={selectedPlan === plan.id ? "default" : "outline"}
                  className="w-full h-12 text-base font-medium"
                >
                  {isLoading && selectedPlan === plan.id ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Processando...
                    </>
                  ) : (
                    "Selecionar Plano"
                  )}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Skip Button */}
        <div className="text-center">
          <Button
            onClick={handleSkip}
            variant="ghost"
            className="text-muted-foreground hover:text-foreground"
          >
            Continuar sem plano
          </Button>
        </div>

        {/* FAQ Section */}
        <div className="mt-16 max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold mb-8 text-center">
            Perguntas Frequentes
          </h2>
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  Posso mudar de plano depois?
                </CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground">
                Sim, você pode fazer upgrade ou downgrade do seu plano a qualquer momento.
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  Há período de teste gratuito?
                </CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground">
                Sim, você tem 7 dias de teste gratuito em qualquer plano.
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  Como funciona o cancelamento?
                </CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground">
                Você pode cancelar sua assinatura a qualquer momento, sem penalidades.
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
