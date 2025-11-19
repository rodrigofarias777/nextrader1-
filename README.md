
# NextTrader

Plataforma completa de trading profissional desenvolvida com Next.js.

## Sobre o Projeto

NextTrader é uma plataforma moderna para traders registrarem suas operações, analisarem performance e gerenciarem seu progresso de forma profissional.

## Tecnologias Utilizadas

- **Next.js 15** - Framework React com App Router
- **TypeScript** - Tipagem estática
- **Tailwind CSS v4** - Estilização moderna
- **Shadcn/UI** - Componentes de interface
- **PostgreSQL** - Banco de dados via PostgREST
- **Autenticação JWT** - Sistema de login seguro

## Começando

Primeiro, execute o servidor de desenvolvimento:

```bash
npm run dev
# ou
yarn dev
# ou
pnpm dev
# ou
bun dev
```

Abra [http://localhost:3000](http://localhost:3000) no seu navegador para ver o resultado.

## Funcionalidades

- ✅ Sistema de autenticação completo (login, registro, recuperação de senha)
- ✅ Dashboard com estatísticas de trading
- ✅ Registro e gerenciamento de trades
- ✅ Análises e gráficos de performance
- ✅ Sistema de metas e objetivos
- ✅ Perfil de trader personalizável
- ✅ Modo claro/escuro

## Estrutura do Projeto

```
src/
├── app/                    # Rotas e páginas (App Router)
├── components/             # Componentes React
│   ├── auth/              # Componentes de autenticação
│   ├── layout/            # Componentes de layout
│   └── ui/                # Componentes UI (Shadcn)
├── lib/                   # Utilitários e configurações
└── types/                 # Definições TypeScript
```

## Saiba Mais

Para aprender mais sobre Next.js, confira os seguintes recursos:

- [Documentação do Next.js](https://nextjs.org/docs)
- [Tutorial Interativo do Next.js](https://nextjs.org/learn)

## Deploy

A forma mais fácil de fazer deploy da sua aplicação Next.js é usar a [Plataforma Vercel](https://vercel.com/new).

Confira a [documentação de deployment do Next.js](https://nextjs.org/docs/app/building-your-application/deploying) para mais detalhes.
