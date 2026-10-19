'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Clock, Mail, Lock, User, ArrowRight, ArrowLeft, AlertCircle, CheckCircle2, KeyRound } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { APP_VERSION } from '@/lib/version';

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    setLoading(true);

    try {
      if (mode === 'forgot') {
        if (!email.trim()) {
          setErrorMessage('Por favor, informe seu e-mail cadastrado.');
          setLoading(false);
          return;
        }

        const origin = typeof window !== 'undefined' ? window.location.origin : '';
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${origin}/auth/callback?next=/redefinir-senha`,
        });

        if (error) {
          setErrorMessage(error.message);
        } else {
          setSuccessMessage(
            'Link de recuperação enviado! Verifique sua caixa de entrada e clique no link para definir sua nova senha.'
          );
        }
      } else if (mode === 'signup') {
        if (!fullName.trim()) {
          setErrorMessage('Por favor, informe seu nome completo.');
          setLoading(false);
          return;
        }

        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: fullName.trim(),
            },
          },
        });

        if (error) {
          setErrorMessage(error.message);
          setLoading(false);
          return;
        }

        if (data.session && data.user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('role, is_approved')
            .eq('id', data.user.id)
            .maybeSingle();

          if (profile?.role === 'admin' || profile?.is_approved === true) {
            router.push('/controle-aprendizado');
          } else {
            router.push('/aguardando-aprovacao');
          }
          router.refresh();
        } else {
          setSuccessMessage(
            'Conta cadastrada com sucesso! Seu acesso está aguardando autorização do Administrador. Assim que aprovado, você poderá fazer login.'
          );
          setMode('signin');
        }
      } else {
        const { data: loginData, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (error) {
          if (error.message.includes('Invalid login credentials')) {
            setErrorMessage('E-mail ou senha incorretos.');
          } else {
            setErrorMessage(error.message);
          }
          setLoading(false);
          return;
        }

        if (loginData.user) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('role, is_approved')
            .eq('id', loginData.user.id)
            .maybeSingle();

          if (profile?.role === 'admin' || profile?.is_approved === true) {
            router.push('/controle-aprendizado');
          } else {
            router.push('/aguardando-aprovacao');
          }
          router.refresh();
        } else {
          router.push('/controle-aprendizado');
          router.refresh();
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Ocorreu um erro inesperado. Tente novamente.';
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
            Sistema Inteligente de Ciclos de Estudo Contínuo
          </p>
        </div>

        {/* Card do Formulário */}
        <div className="rounded-2xl border border-border bg-[#120F24]/90 backdrop-blur-xl p-6 sm:p-8 shadow-2xl">
          {mode === 'forgot' ? (
            <div className="mb-6 flex items-center justify-between border-b border-border/60 pb-3">
              <div className="flex items-center gap-2 text-primary-light">
                <KeyRound className="h-5 w-5" />
                <h2 className="text-sm sm:text-base font-bold text-white">Recuperar Senha</h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setErrorMessage(null);
                  setSuccessMessage(null);
                }}
                className="text-xs text-slate-400 hover:text-white flex items-center gap-1 transition"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Voltar</span>
              </button>
            </div>
          ) : (
            /* Seletor de Modo (Entrar vs Cadastrar) */
            <div className="grid grid-cols-2 gap-2 mb-6 bg-background-elevated/50 p-1 rounded-xl border border-border/60">
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setErrorMessage(null);
                  setSuccessMessage(null);
                }}
                className={`py-2 text-xs font-semibold rounded-lg transition ${
                  mode === 'signin'
                    ? 'bg-primary text-white shadow-[0_0_12px_rgba(139,92,246,0.4)]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Entrar
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setErrorMessage(null);
                  setSuccessMessage(null);
                }}
                className={`py-2 text-xs font-semibold rounded-lg transition ${
                  mode === 'signup'
                    ? 'bg-primary text-white shadow-[0_0_12px_rgba(139,92,246,0.4)]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Criar Conta
              </button>
            </div>
          )}

          {/* Mensagens de Sucesso / Erro */}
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

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Nome Completo
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Seu nome"
                    className="w-full rounded-xl border border-border bg-background-elevated/40 pl-10 pr-4 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                E-mail
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu.email@exemplo.com"
                  className="w-full rounded-xl border border-border bg-background-elevated/40 pl-10 pr-4 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition"
                />
              </div>
              {mode === 'forgot' && (
                <p className="text-[11px] text-slate-400 mt-1.5 leading-relaxed">
                  Informe o e-mail da sua conta para enviarmos o link com token seguro de redefinição.
                </p>
              )}
            </div>

            {mode !== 'forgot' && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-medium text-slate-300">
                    Senha
                  </label>
                  {mode === 'signin' && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode('forgot');
                        setErrorMessage(null);
                        setSuccessMessage(null);
                      }}
                      className="text-[11px] font-medium text-primary-light hover:text-white transition hover:underline"
                    >
                      Esqueceu a senha?
                    </button>
                  )}
                </div>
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
                {mode === 'signup' && (
                  <p className="text-[10px] text-slate-500 mt-1">Mínimo de 6 caracteres.</p>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-[#7C3AED] px-4 py-3 text-xs sm:text-sm font-semibold text-white shadow-[0_0_20px_rgba(139,92,246,0.35)] transition hover:brightness-110 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none"
            >
              {loading ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                <>
                  <span>
                    {mode === 'signin'
                      ? 'Entrar no Cronos'
                      : mode === 'signup'
                      ? 'Criar Conta e Começar'
                      : 'Enviar Link de Recuperação'}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        </div>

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
