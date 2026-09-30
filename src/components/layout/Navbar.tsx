'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Clock,
  Volume2,
  VolumeX,
  CheckCircle2,
  RotateCw,
  BookOpen,
  BarChart3,
} from 'lucide-react';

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

  return (
    <>
      {/* ========================================================= */}
      {/* 1. BARRA SUPERIOR (HEADER FIXO NO TOPO)                   */}
      {/* ========================================================= */}
      <header className="sticky top-0 z-40 w-full border-b border-border bg-[#0E0C18]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3 sm:px-6">
          {/* Logo Cronos */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-primary to-[#A78BFA] shadow-[0_0_15px_rgba(139,92,246,0.35)] transition group-hover:scale-105">
              <Clock className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight text-white">Cronos</span>
          </Link>

          {/* Navegação Central para Desktop / Tablet (Escondida no Celular) */}
          <nav className="hidden md:flex items-center gap-1 sm:gap-2">
            {/* 1. Estudo Diário */}
            <Link
              href="/"
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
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
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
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
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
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
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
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
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                pathname === '/desempenho'
                  ? 'bg-primary text-white shadow-[0_0_10px_rgba(139,92,246,0.3)]'
                  : 'text-slate-400 hover:text-white hover:bg-background-elevated'
              }`}
            >
              Desempenho
            </Link>
          </nav>

          {/* Ações à Direita: Som e Avatar (Sempre 100% visíveis no Desktop e Celular) */}
          <div className="flex items-center gap-2 sm:gap-3">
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

            {/* Avatar Usuário */}
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-tr from-purple-800 to-indigo-600 text-xs font-bold text-white shadow-inner">
              V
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
