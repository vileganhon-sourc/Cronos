'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Clock, ShieldAlert, LogOut, RefreshCw, CheckCircle2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { APP_VERSION } from '@/lib/version';

export default function AguardandoAprovacaoPage() {
  const router = useRouter();
  const supabase = createClient();

  const [loadingCheck, setLoadingCheck] = useState(false);
  const [userData, setUserData] = useState<{
    email?: string;
    fullName?: string;
    createdAt?: string;
  } | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) {
        router.push('/login');
        return;
      }

      supabase
        .from('profiles')
        .select('full_name, email, role, is_approved, created_at')
        .eq('id', user.id)
        .maybeSingle()
        .then(({ data: profile }) => {
          if (profile?.role === 'admin' || profile?.is_approved === true) {
            router.push('/');
            return;
          }

          setUserData({
            email: user.email || '',
            fullName: profile?.full_name || user.user_metadata?.full_name || 'Concurseiro',
            createdAt: profile?.created_at,
          });
        });
    });
  }, [router, supabase]);

  const handleCheckApproval = async () => {
    setLoadingCheck(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }

      const { data: profile } = await supabase
        .from('profiles')
        .select('role, is_approved')
        .eq('id', user.id)
        .maybeSingle();

      if (profile?.role === 'admin' || profile?.is_approved === true) {
        router.push('/');
        router.refresh();
      } else {
        setLoadingCheck(false);
      }
    } catch {
      setLoadingCheck(false);
    }
  };

  const handleLogout = async () => {
    try {
      if (typeof window !== 'undefined') {
        localStorage.clear();
      }
    } catch {}
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-[#0A0814] flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden">
      {/* Elementos neon de fundo */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-72 h-72 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative w-full max-w-lg">
        {/* Logo */}
        <div className="text-center mb-6">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-primary to-[#A78BFA] shadow-[0_0_25px_rgba(139,92,246,0.35)] mb-3">
            <Clock className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Cronos</h1>
        </div>

        {/* Card Principal */}
        <div className="rounded-2xl border border-amber-500/30 bg-[#120F24]/90 backdrop-blur-xl p-6 sm:p-8 shadow-2xl">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-400 mb-4 shadow-[0_0_20px_rgba(245,158,11,0.2)]">
              <ShieldAlert className="h-8 w-8" />
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 mb-3">
              Acesso Pendente de Aprovação
            </div>

            <h2 className="text-lg sm:text-xl font-bold text-white mb-2">
              Conta Criada com Sucesso!
            </h2>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-md mb-6">
              Olá, <span className="font-semibold text-white">{userData?.fullName}</span>. 
              Por segurança, o acesso à plataforma Cronos requer <strong className="text-amber-300">autorização prévia do Administrador</strong>.
            </p>

            <div className="w-full rounded-xl bg-background-elevated/40 border border-border/80 p-4 text-left mb-6 space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">E-mail cadastrado:</span>
                <span className="text-slate-200 font-medium">{userData?.email || '...'}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">Status atual:</span>
                <span className="text-amber-400 font-semibold flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-amber-400 animate-ping" />
                  Aguardando liberação
                </span>
              </div>
            </div>

            <div className="w-full space-y-3">
              <button
                type="button"
                onClick={handleCheckApproval}
                disabled={loadingCheck}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-xs sm:text-sm font-semibold text-white shadow-[0_0_20px_rgba(139,92,246,0.35)] transition hover:brightness-110 active:scale-[0.98] disabled:opacity-50"
              >
                <RefreshCw className={`h-4 w-4 ${loadingCheck ? 'animate-spin' : ''}`} />
                <span>{loadingCheck ? 'Verificando status...' : 'Verificar se já fui autorizado'}</span>
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 rounded-xl border border-border bg-background-elevated/40 px-4 py-2.5 text-xs font-semibold text-slate-300 hover:text-white hover:bg-background-elevated transition"
              >
                <LogOut className="h-4 w-4 text-rose-400" />
                <span>Sair da Conta</span>
              </button>
            </div>
          </div>
        </div>

        <p className="text-center text-[11px] text-slate-500 mt-6">
          Solicite ao administrador a liberação do seu e-mail no painel de usuários.
        </p>

        {/* Rodapé com Copyright */}
        <div className="mt-8 text-center text-xs text-slate-500 space-y-1">
          <p>
            &copy; 2026 <strong className="text-slate-300 font-semibold">Cronos</strong> <span className="font-mono text-primary-light text-[11px]">{APP_VERSION}</span>
          </p>
          <p className="text-[11px] text-slate-400">
            Desenvolvido por <strong className="text-slate-300 font-medium">Daniel Espíndola</strong>.
          </p>
        </div>
      </div>
    </div>
  );
}
