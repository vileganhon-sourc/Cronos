'use client';

import React from 'react';
import { CheckCircle2, Sparkles, BookOpen, Clock, ArrowRight, X, Flame } from 'lucide-react';
import { CycleSubject } from '@/types/database';
import { formatMinutesFriendly } from '@/lib/formatTime';

interface BlockCompletedModalProps {
  isOpen: boolean;
  onClose: () => void;
  subject: CycleSubject | null;
  notebookCode?: string;
  notebookTitle?: string;
  durationMinutes?: number;
  totalStudiedMinutes?: number;
  allocatedMinutes?: number;
  isExtraBlock?: boolean;
  onContinue?: () => void;
  onOpenQuestions?: () => void;
}

export function BlockCompletedModal({
  isOpen,
  onClose,
  subject,
  notebookCode,
  notebookTitle,
  durationMinutes = 15,
  totalStudiedMinutes = 0,
  allocatedMinutes = 60,
  isExtraBlock = false,
  onContinue,
  onOpenQuestions,
}: BlockCompletedModalProps) {
  if (!isOpen || !subject) return null;

  const isTargetAchieved = totalStudiedMinutes >= allocatedMinutes;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="block-complete-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div className="relative w-full max-w-md rounded-2xl border border-border/80 bg-background-card p-6 shadow-2xl shadow-primary/20 transition-all">
        {/* Botão Fechar */}
        <button
          onClick={onClose}
          type="button"
          aria-label="Fechar notificação de conclusão"
          className="absolute right-4 top-4 rounded-xl p-1.5 text-slate-400 hover:bg-background-elevated hover:text-white transition"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Topo / Ícone Celebratório */}
        <div className="flex flex-col items-center text-center space-y-3 pt-2">
          <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-primary to-primary-light shadow-[0_0_25px_rgba(139,92,246,0.45)] ring-2 ring-primary/40 animate-bounce">
            <CheckCircle2 className="h-9 w-9 text-white" />
            {isTargetAchieved && (
              <span className="absolute -top-1.5 -right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white shadow-md ring-2 ring-background-card">
                <Flame className="h-3.5 w-3.5 fill-current" />
              </span>
            )}
          </div>

          <div className="space-y-1">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide uppercase bg-primary/20 text-primary-light border border-primary/30">
              <Sparkles className="h-3 w-3" />
              {isExtraBlock ? 'Bloco Bônus Concluído!' : 'Bloco Líquido Concluído!'}
            </span>
            <h2 id="block-complete-title" className="text-xl font-extrabold text-white tracking-tight">
              Excelente trabalho, Guerreiro!
            </h2>
            <p className="text-xs text-slate-400">
              +{durationMinutes} minutos de foco puro contabilizados no seu ciclo.
            </p>
          </div>
        </div>

        {/* Card de Detalhes da Matéria e Caderno */}
        <div className="my-5 rounded-xl border border-border bg-background-elevated/70 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="h-3.5 w-3.5 rounded-full shrink-0"
                style={{ backgroundColor: subject.color || '#8B5CF6' }}
              />
              <span className="text-sm font-bold text-white truncate">
                {subject.name}
              </span>
            </div>
            {isTargetAchieved ? (
              <span className="shrink-0 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                Meta Batida! 🎯
              </span>
            ) : (
              <span className="shrink-0 text-xs font-mono font-bold text-primary-light">
                {formatMinutesFriendly(totalStudiedMinutes)} / {formatMinutesFriendly(allocatedMinutes)}
              </span>
            )}
          </div>

          {/* Caderno em Estudo */}
          {notebookCode && (
            <div className="flex items-center gap-2.5 text-xs text-slate-300">
              <BookOpen className="h-4 w-4 text-primary-light shrink-0" />
              <div className="min-w-0 flex items-center gap-2 flex-wrap">
                <span className="font-mono font-bold text-primary-light bg-primary/10 px-2 py-0.5 rounded border border-primary/20">
                  {notebookCode}
                </span>
                {notebookTitle && (
                  <span className="text-slate-300 truncate font-medium">
                    {notebookTitle}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Progresso Total Acumulado */}
          <div className="flex items-center justify-between text-xs pt-1 text-slate-400">
            <span className="flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-slate-500" />
              Total estudado nesta matéria:
            </span>
            <strong className="text-white font-mono text-xs">
              {formatMinutesFriendly(totalStudiedMinutes)}
            </strong>
          </div>
        </div>

        {/* Ações */}
        <div className="flex flex-col gap-2 pt-1">
          {onContinue && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onContinue();
              }}
              className="flex items-center justify-center gap-2 w-full rounded-xl bg-gradient-to-r from-primary to-primary-hover px-4 py-3 text-sm font-bold text-white shadow-lg shadow-primary/25 transition hover:opacity-95 active:scale-[0.98]"
            >
              <span>Continuar Estudando</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}

          {onOpenQuestions && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenQuestions();
              }}
              className="flex items-center justify-center gap-2 w-full rounded-xl border border-primary/30 bg-primary/10 px-4 py-2.5 text-xs font-bold text-primary-light hover:bg-primary/20 transition active:scale-[0.98]"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Registrar Questões Resolvidas</span>
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="w-full text-center py-2 text-xs font-medium text-slate-400 hover:text-slate-200 transition"
          >
            Ver Ciclo Contínuo
          </button>
        </div>
      </div>
    </div>
  );
}
