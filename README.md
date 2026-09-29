# Cronos - Sistema de Ciclos de Estudo Contínuo

Sistema moderno para concurseiros baseado na metodologia de ciclos de estudo com blocos líquidos de 15 minutos, gamificação, avanço estrito e analytics.

## 🚀 Stack

* **Framework:** Next.js 14 (App Router) + TypeScript
* **Estilização:** Tailwind CSS (Dark Mode Neon - SaaS Aesthetic)
* **Ícones:** Lucide React
* **Backend & Auth:** Supabase (PostgreSQL, Row Level Security, Triggers)
* **Áudio:** Web Audio API (Sintetizador harmônico nativo)
* **Deploy:** Vercel + GitHub Actions

## 📦 Estrutura do Projeto

* `src/app/page.tsx`: Layout Mobile-First minimalista (Cronômetro no topo e Ciclo Ativo abaixo).
* `src/components/timer/StudyTimer.tsx`: Cronômetro regressivo de 15 min e modo livre (stopwatch).
* `src/components/cycle/ActiveCycleQueue.tsx`: Fila circular do ciclo com visualizador de blocos de 15m e destaque da matéria da vez.
* `src/components/modals/QuestionsModal.tsx`: Registro rápido de questões e cálculo automático de acertos (HU-11).
* `src/components/modals/CycleCompletedModal.tsx`: Celebração de 100% com confetes e desbloqueio do próximo ciclo (HU-10).
* `supabase/schema.sql`: Script DDL completo com tabelas, RLS e triggers de integridade.

## 🛠️ Instalação e Execução Local

```bash
# Instalar dependências
npm install

# Rodar em modo de desenvolvimento
npm run dev

# Gerar build de produção
npm run build
```

## 🗄️ Configuração do Banco de Dados (Supabase)

1. Acesse o **SQL Editor** do seu projeto no Supabase.
2. Copie e cole todo o conteúdo do arquivo `supabase/schema.sql`.
3. Execute o script para criar as tabelas, índices, políticas RLS e triggers automáticos.
