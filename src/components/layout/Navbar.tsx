'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Clock,
  Volume2,
  VolumeX,
  CheckCircle2,
  RotateCw,
  BookOpen,
  BarChart3,
  Shield,
  LogOut,
  User as UserIcon,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

interface NavbarProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenQuestionsModal?: () => void;
}

export function Navbar({
  soundEnabled,
  onToggleSound,
  onOpenQuestionsModal,
}: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  const [userData, setUserData] = useState<{
    email?: string;
    fullName?: string;
    role?: 'user' | 'admin';
  } | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        supabase
          .from('profiles')
          .select('full_name, role, email')
          .eq('id', user.id)
          .maybeSingle()
          .then(({ data: profile }) => {
            setUserData({
              email: user.email || '',
              fullName: profile?.full_name || user.user_metadata?.full_name || (user.email?.split('@')[0] ?? 'Usuário'),
              role: (profile?.role as 'user' | 'admin') || 'user',
            });
          });
      }
    });
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  };

  return (
    <>
      {/* ========================================================= */}
      {/* 1. BARRA SUPERIOR (HEADER FIXO NO TOPO)                   */}
      {/* ========================================================= */}
      <header className="sticky top-0 z-40 w-full border-b border-border bg-[#0E0C18]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          {/* Logo Cronos */}
          <Link href="/" className="flex items-center gap-2 group shrink-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-primary to-[#A78BFA] shadow-[0_0_15px_rgba(139,92,246,0.35)] transition group-hover:scale-105">
              <Clock className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight text-white">Cronos</span>
          </Link>

          {/* Navegação Central para Desktop / Tablet (Escondida no Celular) */}
          <nav className="hidden md:flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* 1. Estudo Diário */}
            <Link
              href="/"
              className={`whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                pathname === '/'
                  ? 'bg-primary text-white shadow-[0_0_10px_rgba(139,92,246,0.3)]'
                  : 'text-slate-400 hover:text-white hover:bg-background-elevated'
              }`}
            >
              Estudo Diário
            </Link>

            {/* 2. Registrar Questões */}
            <Link
              href="/questoes"
              className={`whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                pathname === '/questoes'
                  ? 'bg-primary text-white shadow-[0_0_10px_rgba(139,92,246,0.3)]'
                  : 'text-slate-400 hover:text-white hover:bg-background-elevated'
              }`}
            >
              Registrar Questões
            </Link>

            {/* 3. Configurar Ciclos */}
            <Link
              href="/configurar-ciclos"
              className={`whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                pathname === '/configurar-ciclos'
                  ? 'bg-primary text-white shadow-[0_0_10px_rgba(139,92,246,0.3)]'
                  : 'text-slate-400 hover:text-white hover:bg-background-elevated'
              }`}
            >
              Configurar Ciclos
            </Link>

            {/* 4. Matérias e Cadernos */}
            <Link
              href="/cadernos"
              className={`whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                pathname === '/cadernos'
                  ? 'bg-primary text-white shadow-[0_0_10px_rgba(139,92,246,0.3)]'
                  : 'text-slate-400 hover:text-white hover:bg-background-elevated'
              }`}
            >
              Matérias e Cadernos
            </Link>

            {/* 5. Desempenho */}
            <Link
              href="/desempenho"
              className={`whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                pathname === '/desempenho'
                  ? 'bg-primary text-white shadow-[0_0_10px_rgba(139,92,246,0.3)]'
                  : 'text-slate-400 hover:text-white hover:bg-background-elevated'
              }`}
            >
              Desempenho
            </Link>
          </nav>

          {/* Ações à Direita: Som e Avatar (Sempre 100% visíveis no Desktop e Celular) */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Toggle Som */}
            <button
              onClick={onToggleSound}
              aria-label="Alternar Alerta Sonoro"
              title={
                soundEnabled
                  ? 'Alertas sonoros ativados (clique para mutar)'
                  : 'Alertas sonoros mutados (clique para ativar e testar o sino)'
              }
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-background-card text-slate-300 transition hover:border-border-hover hover:text-white active:scale-95"
            >
              {soundEnabled ? (
                <Volume2 className="h-4 w-4 text-primary-light" />
              ) : (
                <VolumeX className="h-4 w-4 text-slate-500" />
              )}
            </button>

            {/* Avatar Usuário com Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="flex items-center gap-1.5 focus:outline-none"
                aria-label="Abrir Menu de Usuário"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-tr from-purple-800 to-indigo-600 text-xs font-bold text-white shadow-inner border border-primary/40 transition hover:scale-105">
                  {userData?.fullName?.[0]?.toUpperCase() || userData?.email?.[0]?.toUpperCase() || 'C'}
                </div>
                {userData?.role === 'admin' && (
                  <span className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    <Shield className="h-2.5 w-2.5" />
                    ADMIN
                  </span>
                )}
              </button>

              {/* Menu Dropdown */}
              {isMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setIsMenuOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-border bg-[#141029] p-3 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-150">
                    <div className="border-b border-border/60 pb-2.5 mb-2 px-1">
                      <p className="text-xs font-bold text-white truncate">
                        {userData?.fullName || 'Usuário'}
                      </p>
                      <p className="text-[11px] text-slate-400 truncate">
                        {userData?.email || ''}
                      </p>
                      <div className="mt-1.5 flex items-center gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                            userData?.role === 'admin'
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              : 'bg-primary/20 text-primary-light border border-primary/30'
                          }`}
                        >
                          {userData?.role === 'admin' ? (
                            <>
                              <Shield className="h-3 w-3" />
                              Administrador
                            </>
                          ) : (
                            <>
                              <UserIcon className="h-3 w-3" />
                              Concurseiro
                            </>
                          )}
                        </span>
                      </div>
                    </div>

                    {userData?.role === 'admin' && (
                      <Link
                        href="/admin"
                        onClick={() => setIsMenuOpen(false)}
                        className="w-full mb-1 flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-500/10 transition text-left"
                      >
                        <Shield className="h-4 w-4 text-amber-400" />
                        <span>Gerenciar Usuários</span>
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/10 hover:text-rose-200 transition text-left"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Sair da Conta</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* ========================================================= */}
      {/* 2. BARRA DE NAVEGAÇÃO INFERIOR FIXA PARA CELULAR (MOBILE) */}
      {/* ========================================================= */}
      <nav
        aria-label="Navegação Mobile"
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 border-t border-border/80 bg-[#0E0C18]/95 backdrop-blur-lg px-1.5 py-1.5 shadow-[0_-4px_25px_rgba(0,0,0,0.6)]"
      >
        <div className="grid grid-cols-5 items-center justify-around">
          {/* 1. Estudo Diário */}
          <Link
            href="/"
            className={`flex flex-col items-center justify-center py-1 px-0.5 rounded-xl transition active:scale-95 ${
              pathname === '/'
                ? 'text-primary-light font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <div
              className={`flex h-7 w-7 items-center justify-center rounded-lg transition ${
                pathname === '/'
                  ? 'bg-primary/20 shadow-[0_0_10px_rgba(139,92,246,0.35)]'
                  : ''
              }`}
            >
              <Clock className="h-4 w-4" />
            </div>
            <span className="text-[9px] tracking-tight mt-0.5">Estudo</span>
          </Link>

          {/* 2. Registrar Questões */}
          <Link
            href="/questoes"
            className={`flex flex-col items-center justify-center py-1 px-0.5 rounded-xl transition active:scale-95 ${
              pathname === '/questoes'
                ? 'text-primary-light font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <div
              className={`flex h-7 w-7 items-center justify-center rounded-lg transition ${
                pathname === '/questoes'
                  ? 'bg-primary/20 shadow-[0_0_10px_rgba(139,92,246,0.35)]'
                  : ''
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
            </div>
            <span className="text-[9px] tracking-tight mt-0.5">Questões</span>
          </Link>

          {/* 3. Configurar Ciclos */}
          <Link
            href="/configurar-ciclos"
            className={`flex flex-col items-center justify-center py-1 px-0.5 rounded-xl transition active:scale-95 ${
              pathname === '/configurar-ciclos'
                ? 'text-primary-light font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <div
              className={`flex h-7 w-7 items-center justify-center rounded-lg transition ${
                pathname === '/configurar-ciclos'
                  ? 'bg-primary/20 shadow-[0_0_10px_rgba(139,92,246,0.35)]'
                  : ''
              }`}
            >
              <RotateCw className="h-4 w-4" />
            </div>
            <span className="text-[9px] tracking-tight mt-0.5">Ciclos</span>
          </Link>

          {/* 4. Matérias e Cadernos */}
          <Link
            href="/cadernos"
            className={`flex flex-col items-center justify-center py-1 px-0.5 rounded-xl transition active:scale-95 ${
              pathname === '/cadernos'
                ? 'text-primary-light font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <div
              className={`flex h-7 w-7 items-center justify-center rounded-lg transition ${
                pathname === '/cadernos'
                  ? 'bg-primary/20 shadow-[0_0_10px_rgba(139,92,246,0.35)]'
                  : ''
              }`}
            >
              <BookOpen className="h-4 w-4" />
            </div>
            <span className="text-[9px] tracking-tight mt-0.5">Cadernos</span>
          </Link>

          {/* 5. Desempenho */}
          <Link
            href="/desempenho"
            className={`flex flex-col items-center justify-center py-1 px-0.5 rounded-xl transition active:scale-95 ${
              pathname === '/desempenho'
                ? 'text-primary-light font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <div
              className={`flex h-7 w-7 items-center justify-center rounded-lg transition ${
                pathname === '/desempenho'
                  ? 'bg-primary/20 shadow-[0_0_10px_rgba(139,92,246,0.35)]'
                  : ''
              }`}
            >
              <BarChart3 className="h-4 w-4" />
            </div>
            <span className="text-[9px] tracking-tight mt-0.5">Desempenho</span>
          </Link>
        </div>
      </nav>
    </>
  );
}
