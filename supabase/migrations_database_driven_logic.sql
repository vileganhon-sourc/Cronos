-- ============================================================
-- CRONOS - DATABASE DRIVEN LOGIC & RPC FUNCTIONS
-- Transações Atômicas e Agregação de Estatísticas no PostgreSQL
-- ============================================================

-- 1. Função RPC: complete_study_block
-- Executa a conclusão de bloco de estudo com atomicidade total:
-- - Insere sessão em study_sessions
-- - Incrementa studied_minutes da disciplina
-- - Verifica se a matéria ou o ciclo inteiro atingiu a meta da volta
-- - Atualiza o ponteiro da fila circular
create or replace function public.complete_study_block(
  p_cycle_id uuid,
  p_subject_id uuid,
  p_duration_seconds int,
  p_notebook_code text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_minutes int := greatest(1, round(p_duration_seconds / 60.0));
  v_sub record;
  v_new_studied int;
  v_is_sub_completed boolean := false;
  v_is_cycle_completed boolean := false;
  v_next_subject_id uuid := null;
  v_session_id uuid;
  v_current_idx int;
  v_meta jsonb := '{}'::jsonb;
begin
  if v_user_id is null then
    raise exception 'Acesso negado: Usuário não autenticado';
  end if;

  -- 1. Localiza a matéria e bloqueia para atualização segura
  select * into v_sub from public.cycle_subjects 
  where id = p_subject_id and user_id = v_user_id and cycle_id = p_cycle_id
  for update;
  
  if not found then
    raise exception 'Disciplina não encontrada ou não pertence ao usuário';
  end if;

  -- 2. Insere a sessão de estudo de forma atômica
  insert into public.study_sessions (
    user_id,
    cycle_id,
    subject_id,
    duration_seconds,
    blocks_count,
    mode,
    notes,
    completed_at
  ) values (
    v_user_id,
    p_cycle_id,
    p_subject_id,
    p_duration_seconds,
    greatest(1, round(v_minutes / 15.0)),
    'countdown',
    p_notebook_code,
    now()
  ) returning id into v_session_id;

  -- 3. Atualiza os minutos estudados na volta da matéria
  v_new_studied := v_sub.studied_minutes + v_minutes;
  v_is_sub_completed := v_new_studied >= v_sub.allocated_minutes;

  -- Atualiza metadados JSON se existirem
  if v_sub.notes is not null and (v_sub.notes like '{%' or v_sub.notes like '[%') then
    begin
      v_meta := v_sub.notes::jsonb;
    exception when others then
      v_meta := '{}'::jsonb;
    end;
  end if;

  if p_notebook_code is not null then
    v_meta := jsonb_set(v_meta, '{last_studied}', to_jsonb(p_notebook_code));
  end if;

  update public.cycle_subjects 
  set studied_minutes = v_new_studied,
      notes = v_meta::text
  where id = p_subject_id;

  -- 4. Verifica se o ciclo inteiro foi concluído na volta
  select not exists (
    select 1 from public.cycle_subjects 
    where cycle_id = p_cycle_id 
      and user_id = v_user_id 
      and id <> p_subject_id 
      and studied_minutes < allocated_minutes
  ) and v_is_sub_completed into v_is_cycle_completed;

  -- 5. Decisão de Ponteiro e Reinício de Volta
  if v_is_cycle_completed then
    -- Reinicia minutos da volta de todas as matérias
    update public.cycle_subjects 
    set studied_minutes = 0 
    where cycle_id = p_cycle_id and user_id = v_user_id;
    
    -- Ponteiro volta para a 1ª matéria do ciclo
    select id into v_next_subject_id from public.cycle_subjects 
    where cycle_id = p_cycle_id and user_id = v_user_id 
    order by display_order asc limit 1;
  elsif v_is_sub_completed then
    -- Busca a próxima matéria pendente na ordem circular
    select id into v_next_subject_id from public.cycle_subjects 
    where cycle_id = p_cycle_id 
      and user_id = v_user_id 
      and display_order > v_sub.display_order
      and studied_minutes < allocated_minutes
    order by display_order asc limit 1;

    -- Se não houver após ela, procura do início
    if v_next_subject_id is null then
      select id into v_next_subject_id from public.cycle_subjects 
      where cycle_id = p_cycle_id 
        and user_id = v_user_id 
        and studied_minutes < allocated_minutes
      order by display_order asc limit 1;
    end if;

    if v_next_subject_id is null then
      v_next_subject_id := p_subject_id;
    end if;
  else
    -- Permanece na mesma matéria para os próximos blocos
    v_next_subject_id := p_subject_id;
  end if;

  -- 6. Atualiza configurações do usuário (ponteiro)
  insert into public.user_cycle_settings (
    user_id, active_cycle_id, current_subject_pointer_id, updated_at
  ) values (
    v_user_id, p_cycle_id, v_next_subject_id, now()
  ) on conflict (user_id) do update set
    current_subject_pointer_id = excluded.current_subject_pointer_id,
    updated_at = now();

  -- 7. Retorno consolidado
  return jsonb_build_object(
    'success', true,
    'session_id', v_session_id,
    'new_studied_minutes', case when v_is_cycle_completed then 0 else v_new_studied end,
    'is_subject_completed', v_is_sub_completed,
    'is_cycle_completed', v_is_cycle_completed,
    'next_pointer_id', v_next_subject_id
  );
end;
$$;

-- 2. Função RPC: get_study_metrics
-- Agregação instantânea de horas estudadas no PostgreSQL (Hoje, Semana, Mês, Total)
create or replace function public.get_study_metrics(
  p_subject_id uuid default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_today_secs bigint := 0;
  v_week_secs bigint := 0;
  v_month_secs bigint := 0;
  v_total_secs bigint := 0;
begin
  if v_user_id is null then
    return jsonb_build_object(
      'today_minutes', 0,
      'week_minutes', 0,
      'month_minutes', 0,
      'total_minutes', 0
    );
  end if;

  select
    coalesce(sum(case when completed_at >= date_trunc('day', now()) then duration_seconds else 0 end), 0),
    coalesce(sum(case when completed_at >= date_trunc('week', now()) then duration_seconds else 0 end), 0),
    coalesce(sum(case when completed_at >= date_trunc('month', now()) then duration_seconds else 0 end), 0),
    coalesce(sum(duration_seconds), 0)
  into
    v_today_secs, v_week_secs, v_month_secs, v_total_secs
  from public.study_sessions
  where user_id = v_user_id
    and (p_subject_id is null or subject_id = p_subject_id);

  return jsonb_build_object(
    'today_minutes', round(v_today_secs / 60.0),
    'week_minutes', round(v_week_secs / 60.0),
    'month_minutes', round(v_month_secs / 60.0),
    'total_minutes', round(v_total_secs / 60.0)
  );
end;
$$;

-- 3. Função RPC: reset_cycle_round
-- Reseta os blocos da volta atual de todas as matérias do ciclo com segurança atômica
create or replace function public.reset_cycle_round(
  p_cycle_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_first_id uuid;
begin
  if v_user_id is null then
    raise exception 'Acesso negado: Usuário não autenticado';
  end if;

  -- 1. Zera studied_minutes da volta das matérias do ciclo
  update public.cycle_subjects 
  set studied_minutes = 0 
  where cycle_id = p_cycle_id and user_id = v_user_id;

  -- 2. Localiza a primeira matéria da fila
  select id into v_first_id 
  from public.cycle_subjects 
  where cycle_id = p_cycle_id and user_id = v_user_id 
  order by display_order asc limit 1;

  -- 3. Atualiza ponteiro para o início da fila
  update public.user_cycle_settings 
  set current_subject_pointer_id = v_first_id, updated_at = now()
  where user_id = v_user_id;

  return jsonb_build_object(
    'success', true,
    'first_subject_id', v_first_id
  );
end;
$$;
