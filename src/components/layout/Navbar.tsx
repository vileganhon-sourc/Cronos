'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Clock, Volume2, VolumeX } from 'lucide-react';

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
          <button
            onClick={onOpenQuestionsModal}
            className="rounded-lg px-3 py-1.5 text-xs font-semibold transition text-slate-400 hover:text-white hover:bg-background-elevated"
          >
            Registrar Questões
          </button>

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
        </nav>

        {/* Ações à Direita */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Toggle Som (HU-04) */}
          <button
            onClick={onToggleSound}
            aria-label="Alternar Alerta Sonoro"
            title={
              soundEnabled
                ? 'Alertas sonoros ativados (clique para mutar)'
                : 'Alertas sonoros mutados (clique para ativar e testar o sino)'
            }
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
