'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Clock, Volume2, VolumeX, PlusCircle } from 'lucide-react';
import { useStudyContext } from '@/context/StudyContext';

interface NavbarProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenQuestionsModal: () => void;
}

export function Navbar({
  soundEnabled,
  onToggleSound,
  onOpenQuestionsModal,
}: NavbarProps) {
  const pathname = usePathname();
  const { catalogNotebooks } = useStudyContext();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-[#0E0C18]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3 sm:px-6">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-primary to-[#A78BFA] shadow-[0_0_15px_rgba(139,92,246,0.35)]">
            <Clock className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white">Cronos</span>
        </div>

        {/* Navegação Central */}
        <nav className="flex items-center gap-1 sm:gap-2">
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
          <Link
            href="/cadernos"
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              pathname === '/cadernos'
                ? 'bg-primary text-white shadow-[0_0_10px_rgba(139,92,246,0.3)]'
                : 'text-slate-400 hover:text-white hover:bg-background-elevated'
            }`}
          >
            <span>Cadernos</span>
            <span className="rounded-full bg-purple-950/80 border border-primary/40 px-1.5 text-[10px] text-primary-light font-mono">
              {catalogNotebooks.length}
            </span>
          </Link>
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
        </nav>

        {/* Ações à Direita */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Botão Registrar Questões (HU-11) */}
          <button
            onClick={onOpenQuestionsModal}
            className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-white shadow-[0_0_12px_rgba(139,92,246,0.3)] transition hover:bg-primary-hover active:scale-95"
          >
            <PlusCircle className="h-4 w-4" />
            <span className="hidden sm:inline">Registrar Questões</span>
            <span className="sm:hidden">+ Questões</span>
          </button>

          {/* Toggle Som (HU-04) */}
          <button
            onClick={onToggleSound}
            aria-label="Alternar Alerta Sonoro"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-background-card text-slate-300 transition hover:border-border-hover hover:text-white"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4 text-primary-light" />
            ) : (
              <VolumeX className="h-4 w-4 text-slate-500" />
            )}
          </button>

          {/* Avatar Usuário */}
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-tr from-purple-800 to-indigo-600 text-xs font-bold text-white shadow-inner">
            V
          </div>
        </div>
      </div>
    </header>
  );
}
