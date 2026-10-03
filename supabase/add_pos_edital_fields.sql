-- =========================================================================
-- MIGRATION: ADIÇÃO DOS CAMPOS DO MODO PÓS-EDITAL (RETA FINAL)
-- =========================================================================
-- Adiciona suporte para Modo Pós-Edital, Data do Concurso Alvo,
-- Nome do Cargo/Órgão e Meta Diária de Questões em public.user_evolution_state
-- =========================================================================

alter table public.user_evolution_state
  add column if not exists study_mode text default 'evolucao' check (study_mode in ('evolucao', 'pos_edital')),
  add column if not exists exam_date timestamptz,
  add column if not exists exam_target_name text default 'Concurso Alvo',
  add column if not exists daily_questions_goal int default 60;

-- Comentários descritivos das novas colunas
comment on column public.user_evolution_state.study_mode is 'Modo de estudo do aluno: evolucao (pré-edital com travas metodológicas) ou pos_edital (reta final sem travas)';
comment on column public.user_evolution_state.exam_date is 'Data limite / dia da prova do concurso para contagem regressiva';
comment on column public.user_evolution_state.exam_target_name is 'Nome do concurso ou cargo visado na reta final (ex: PC-SP Escrivão)';
comment on column public.user_evolution_state.daily_questions_goal is 'Meta diária de resolução de questões no pós-edital';
