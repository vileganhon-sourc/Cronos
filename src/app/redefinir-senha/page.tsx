'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Clock, Lock, ArrowRight, AlertCircle, CheckCircle2, KeyRound } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { APP_VERSION } from '@/lib/version';

export default function RedefinirSenhaPage() {
  const router = useRouter();
  const supabase = createClient();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [hasValidSession, setHasValidSession] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setCheckingSession(false);
      if (user) {
        setHasValidSession(true);
      } else {
        setErrorMessage(
          'Sessão de recuperação não encontrada ou expirada. Por favor, solicite um novo link de recuperação.'
        );
      }
    });
  }, [supabase]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (password.length < 6) {
      setErrorMessage('A nova senha deve possuir no mínimo 6 caracteres.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('A confirmação de senha não confere com a nova senha digitada.');
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.updateUser({
        password,
      });

      if (error) {
        setErrorMessage(error.message);
      } else {
        setSuccessMessage('Senha atualizada com sucesso! Redirecionando para o sistema...');
        setTimeout(() => {
          router.push('/controle-aprendizado');
          router.refresh();
        }, 1500);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Falha ao redefinir senha.';
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0814] flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden">
      {/* Luzes de fundo decorativas neon */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-72 h-72 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative w-full max-w-md">
        {/* Logo e Cabeçalho */}
        <div className="text-center mb-8">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-primary to-[#A78BFA] shadow-[0_0_30px_rgba(139,92,246,0.45)] mb-4">
            <Clock className="h-7 w-7 text-white" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            Cronos
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Redefinição Segura de Senha
          </p>
        </div>

        {/* Card do Formulário */}
        <div className="rounded-2xl border border-border bg-[#120F24]/90 backdrop-blur-xl p-6 sm:p-8 shadow-2xl">
          <div className="mb-6 flex items-center gap-2 border-b border-border/60 pb-3 text-primary-light">
            <KeyRound className="h-5 w-5" />
            <h2 className="text-sm sm:text-base font-bold text-white">Definir Nova Senha</h2>
          </div>

          {checkingSession ? (
            <div className="flex flex-col items-center justify-center py-8 space-y-3">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
              <p className="text-xs text-slate-400">Validando link de segurança...</p>
            </div>
          ) : (
            <>
              {errorMessage && (
                <div className="mb-4 flex items-center gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-300 animate-in fade-in duration-200">
                  <AlertCircle className="h-4 w-4 flex-shrink-0 text-rose-400" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {successMessage && (
                <div className="mb-4 flex items-center gap-2.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-300 animate-in fade-in duration-200">
                  <CheckCircle2 className="h-4 w-4 flex-shrink-0 text-emerald-400" />
                  <span>{successMessage}</span>
                </div>
              )}

              {hasValidSession ? (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Nova Senha
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full rounded-xl border border-border bg-background-elevated/40 pl-10 pr-4 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition"
                      />
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1">Mínimo de 6 caracteres.</p>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">
                      Confirmar Nova Senha
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full rounded-xl border border-border bg-background-elevated/40 pl-10 pr-4 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full mt-2 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-[#7C3AED] px-4 py-3 text-xs sm:text-sm font-semibold text-white shadow-[0_0_20px_rgba(139,92,246,0.35)] transition hover:brightness-110 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none"
                  >
                    {loading ? (
                      <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    ) : (
                      <>
                        <span>Salvar Nova Senha</span>
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </form>
              ) : (
                <div className="text-center pt-2">
                  <button
                    type="button"
                    onClick={() => router.push('/login')}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-background-elevated px-4 py-2.5 text-xs font-semibold text-white hover:bg-border transition"
                  >
                    Voltar para o Login
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Rodapé */}
        <div className="mt-8 text-center text-xs text-slate-500 space-y-1">
          <p>
            &copy; 2026 <strong className="text-slate-300 font-semibold">Cronos</strong> <span className="font-mono text-primary-light text-[11px]">{APP_VERSION}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
