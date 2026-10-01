-- =========================================================================
-- CORREÇÃO DO ÚLTIMO AVISO: Signed-In Users Can Execute SECURITY DEFINER Function
-- =========================================================================
-- A função public.is_admin() não precisa de privilégios de superusuário (SECURITY DEFINER),
-- pois os usuários autenticados já possuem permissão de leitura em seu próprio perfil.
-- Convertendo para SECURITY INVOKER, o aviso do Security Advisor é zerado completamente.
-- =========================================================================

create or replace function public.is_admin()
returns boolean
language sql
security invoker
set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

-- Permite execução apenas para usuários autenticados (usado nas políticas RLS)
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;
