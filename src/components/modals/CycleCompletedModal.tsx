'use client';

import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Trophy, ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react';
import { StudyCycle } from '@/types/database';

interface CycleCompletedModalProps {
  isOpen: boolean;
  cycle: StudyCycle | null;
  onAdvanceToNextCycle: () => void;
}

export function CycleCompletedModal({
  isOpen,
  cycle,
  onAdvanceToNextCycle,
}: CycleCompletedModalProps) {
  useEffect(() => {
    if (isOpen) {
      // Disparo de Confetes (HU-10)
      const duration = 3 * 1000;
      const animationEnd = Date.now() + duration;

      const frame = () => {
        confetti({
          particleCount: 4,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: ['#8B5CF6', '#10B981', '#F59E0B'],
        });
        confetti({
          particleCount: 4,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: ['#8B5CF6', '#10B981', '#F59E0B'],
        });

        if (Date.now() < animationEnd) {
          requestAnimationFrame(frame);
        }
      };

      frame();
    }
  }, [isOpen]);

  if (!isOpen || !cycle) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
      <div className="w-full max-w-md rounded-3xl border border-primary/50 bg-[#161226] p-7 text-center shadow-[0_0_50px_rgba(139,92,246,0.35)] animate-in fade-in zoom-in-95 duration-200">
        {/* Ícone de Troféu com Brilho */}
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-300 shadow-[0_0_25px_rgba(245,158,11,0.5)]">
          <Trophy className="h-9 w-9 text-slate-950" />
        </div>

        <div className="mt-4 flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-widest text-primary-light">
          <Sparkles className="h-4 w-4" />
          <span>Meta Concluída com Sucesso!</span>
          <Sparkles className="h-4 w-4" />
        </div>

        <h3 className="mt-2 text-2xl font-extrabold text-white">
          Ciclo #{cycle.cycle_number} Finalizado!
        </h3>

        <p className="mt-2 text-xs sm:text-sm text-slate-300">
          Você completou 100% de todos os blocos previstos para{' '}
          <strong className="text-white">{cycle.name}</strong>. Todas as horas líquidas e questões foram consolidadas.
        </p>

        {/* Resumo */}
        <div className="my-5 rounded-2xl border border-border bg-background/60 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Status do Ciclo:</span>
            <span className="flex items-center gap-1 font-semibold text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5" /> 100% Concluído
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
            <span>Próximo Ciclo:</span>
            <span className="font-semibold text-primary-light">
              Ciclo #{cycle.cycle_number + 1} Desbloqueado!
            </span>
          </div>
        </div>

        {/* Botão de Avanço */}
        <button
          onClick={onAdvanceToNextCycle}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-[#7C3AED] py-3.5 text-sm font-bold text-white shadow-lg shadow-primary/40 transition hover:opacity-95 active:scale-95"
        >
          <span>Carregar Novo Ciclo</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
