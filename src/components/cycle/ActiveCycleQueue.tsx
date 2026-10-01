'use client';

import React from 'react';
import { Check, Eye, EyeOff, Lock, RotateCw, BookOpen } from 'lucide-react';
import { CycleSubject } from '@/types/database';
import { NotebookItem } from '@/data/initialNotebooks';
import { resolveSubjectCode } from '@/context/StudyContext';

interface ActiveCycleQueueProps {
  cycleName?: string;
  subjects: CycleSubject[];
  currentPointerId: string | null;
  onSelectSubject: (subject: CycleSubject) => void;
  hideCompleted: boolean;
  onToggleHideCompleted: () => void;
  cycles?: {
    id: string;
    cycle_number: number;
    name: string;
    is_unlocked?: boolean;
    is_completed?: boolean;
  }[];
  activeCycleNumber?: number;
  onSelectCycle?: (cycleNumber: number) => void;
  selectedNotebookCode?: string;
  notebooks?: NotebookItem[];
  getLastStudiedNotebookForSubject?: (
    subjectCode: string,
    currentCycleNumber?: number
  ) => string | null;
}

export function ActiveCycleQueue({
  cycleName,
  subjects,
  currentPointerId,
  onSelectSubject,
  hideCompleted,
  onToggleHideCompleted,
  cycles,
  activeCycleNumber,
  onSelectCycle,
  selectedNotebookCode,
  notebooks,
  getLastStudiedNotebookForSubject,
}: ActiveCycleQueueProps) {
  // Filtro de matérias concluídas (HU-08)
  const filteredSubjects = subjects.filter((s) => {
    if (hideCompleted && s.studied_minutes >= s.allocated_minutes) {
      return false;
    }
    return true;
  });

  const totalSubjects = subjects.length;

  // Regra de Negócio: O ciclo é considerado iniciado quando possui minutos estudados e ainda não foi 100% concluído.
  // Apenas enquanto o ciclo iniciado estiver em andamento a troca para outros ciclos fica bloqueada.
  const isCurrentCycleCompleted =
    subjects.length > 0 &&
    subjects.every((s) => s.studied_minutes >= s.allocated_minutes);
  const isCurrentCycleStarted =
    subjects.some((s) => s.studied_minutes > 0) && !isCurrentCycleCompleted;

  return (
    <div className="w-full rounded-2xl border border-border bg-background-card p-5 sm:p-6 shadow-xl transition-all">
      {/* Topo do Elemento: Título 'Controle de Ciclos' com Ícone e Ações */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
        <div className="flex items-center gap-2">
          <RotateCw className="h-5 w-5 text-primary-light" />
          <h2 className="text-sm sm:text-base font-semibold tracking-wide text-slate-100">
            Controle de Ciclos
          </h2>
        </div>

        {/* Toggle Ocultar Concluídas (HU-08) */}
        <button
          onClick={onToggleHideCompleted}
          className="flex items-center gap-1.5 rounded-lg border border-border bg-background/60 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-border-hover hover:text-white"
        >
          {hideCompleted ? (
            <>
              <Eye className="h-3.5 w-3.5 text-slate-400" />
              <span>Mostrar Concluídas</span>
            </>
          ) : (
            <>
              <EyeOff className="h-3.5 w-3.5 text-slate-400" />
              <span>Ocultar Concluídas</span>
            </>
          )}
        </button>
      </div>

      {/* Botões dos Ciclos: Ciclo 1, Ciclo 2 e Ciclo 3 ABAIXO do texto */}
      {cycles && cycles.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-2 border-b border-border/60 pb-3">
          {cycles.map((c) => {
            const isSelected = c.cycle_number === activeCycleNumber;
            // Bloqueia outros ciclos apenas se o ciclo atual já foi iniciado e ainda não concluído
            const isLockedDueToProgress = isCurrentCycleStarted && !isSelected;
            const canSelect = !isLockedDueToProgress;

            return (
              <button
                key={c.id}
                disabled={!canSelect}
                onClick={() => canSelect && onSelectCycle?.(c.cycle_number)}
                title={
                  isSelected
                    ? `Ciclo ${c.cycle_number} selecionado`
                    : isLockedDueToProgress
                    ? 'Ciclo iniciado: conclua todas as matérias e blocos deste ciclo para escolher um novo ciclo'
                    : `Escolher Ciclo ${c.cycle_number}`
                }
                className={`flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition active:scale-95 ${
                  isSelected
                    ? 'bg-primary text-white shadow-md shadow-primary/30 ring-1 ring-primary-light'
                    : canSelect
                    ? 'border border-border bg-background/50 text-slate-300 hover:border-border-hover hover:text-white'
                    : 'border border-border/40 bg-background/30 text-slate-500 cursor-not-allowed opacity-50'
                }`}
              >
                <span>Ciclo {c.cycle_number}</span>
                {isLockedDueToProgress ? (
                  <Lock className="h-3 w-3 text-slate-500" />
                ) : c.is_completed ? (
                  <Check className="h-3 w-3 text-emerald-400" />
                ) : null}
              </button>
            );
          })}
        </div>
      )}

      {/* Lista de Cards de Matérias */}
      <div className="mt-4 flex flex-col gap-3">
        {filteredSubjects.length === 0 ? (
          <div className="py-8 text-center text-sm text-slate-400">
            {totalSubjects === 0 ? 'Nenhuma disciplina incluída neste ciclo. Configure em "Configurar Ciclos".' : 'Todas as matérias deste ciclo foram concluídas! 🎉'}
          </div>
        ) : (
          filteredSubjects.map((subject) => {
            const isPointer = subject.id === currentPointerId;
            const blockMins = subject.block_minutes || 15;
            const totalBlocks = subject.blocks || Math.max(1, Math.round(subject.allocated_minutes / blockMins));
            const completedBlocks = Math.min(
              totalBlocks,
              Math.floor(subject.studied_minutes / blockMins)
            );
            const percent = subject.allocated_minutes > 0
              ? Math.min(100, Math.round((subject.studied_minutes / subject.allocated_minutes) * 100))
              : 0;

            // Formatação de minutos para horas e minutos
            const formatDuration = (mins: number) => {
              const h = Math.floor(mins / 60);
              const m = mins % 60;
              if (h > 0 && m > 0) return `${h}h ${m}m`;
              if (h > 0) return `${h}h`;
              return `${m}m`;
            };

            const sCode = subject.code || resolveSubjectCode(subject.name, subject.display_order);

            // Determina o último caderno estudado daquela disciplina (do ciclo atual ou de ciclos anteriores)
            let lastStudiedCode =
              completedBlocks > 0
                ? (subject.assigned_notebooks?.[completedBlocks - 1] ||
                   subject.assigned_notebooks?.[0] ||
                   (getLastStudiedNotebookForSubject && sCode ? getLastStudiedNotebookForSubject(sCode, activeCycleNumber) : null))
                : (subject.assigned_notebooks?.[0] ||
                   (getLastStudiedNotebookForSubject && sCode ? getLastStudiedNotebookForSubject(sCode, activeCycleNumber) : null) ||
                   (isPointer && selectedNotebookCode ? selectedNotebookCode : null));

            // Se ainda não houve blocos estudados no ciclo atual, busca o histórico de ciclos anteriores
            if (completedBlocks === 0 && getLastStudiedNotebookForSubject && sCode) {
              const historicalCode = getLastStudiedNotebookForSubject(sCode, activeCycleNumber);
              if (historicalCode) {
                lastStudiedCode = historicalCode;
              }
            }

            const matchingNb = lastStudiedCode && notebooks
              ? notebooks.find(
                  (n) =>
                    (!sCode || n.subject_code === sCode) &&
                    (n.name.includes(lastStudiedCode) || `CA${String(n.display_order).padStart(2, '0')}` === lastStudiedCode)
                )
              : null;

            const topic = matchingNb
              ? matchingNb.name.split(' - ').slice(2).join(' - ') || matchingNb.topics || matchingNb.name
              : '';

            return (
              <div
                key={subject.id}
                onClick={() => onSelectSubject(subject)}
                className={`relative rounded-xl border p-4 transition-all duration-200 cursor-pointer ${
                  isPointer
                    ? 'border-primary/80 bg-background-elevated/70 shadow-[0_0_20px_rgba(139,92,246,0.15)] ring-1 ring-primary/40'
                    : 'border-border bg-background/50 hover:border-border-hover hover:bg-background/80'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  {/* Informações da Matéria */}
                  <div className="flex items-start gap-3">
                    <span
                      className="mt-1 h-3 w-3 rounded-full shrink-0"
                      style={{ backgroundColor: subject.color }}
                    />
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm sm:text-base font-bold text-slate-100">
                          {subject.name}
                        </h3>
                        {subject.is_revision && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                            Revisar
                          </span>
                        )}
                      </div>

                      <p className="mt-1 text-xs text-slate-400">
                        {formatDuration(subject.studied_minutes)} de{' '}
                        {formatDuration(subject.allocated_minutes)} ·{' '}
                        <strong className="text-slate-200">{percent}%</strong>
                      </p>

                      {/* Visualizador de Blocos com Cadernos Atribuídos */}
                      <div className="mt-2.5 flex items-center gap-1.5 flex-wrap">
                        {Array.from({ length: totalBlocks }).map((_, idx) => {
                          const isFilled = idx < completedBlocks;
                          const isCurrent = isPointer && idx === completedBlocks;
                          const assignedCode =
                            subject.assigned_notebooks?.[idx] ||
                            (isCurrent && selectedNotebookCode ? selectedNotebookCode : null);

                          return (
                            <div
                              key={idx}
                              title={
                                assignedCode
                                  ? `Bloco ${idx + 1}: ${assignedCode}${
                                      isFilled ? ' (Concluído)' : isCurrent ? ' (Em andamento)' : ''
                                    }`
                                  : `Bloco ${idx + 1}`
                              }
                              className={`h-6 min-w-[36px] px-1.5 rounded-lg border flex items-center justify-center gap-1 text-[11px] font-mono font-bold transition-all ${
                                isFilled
                                  ? 'border-primary bg-primary text-white shadow-[0_0_8px_rgba(139,92,246,0.4)]'
                                  : isCurrent
                                  ? 'border-primary/90 bg-primary/20 text-primary-light ring-2 ring-primary/60 shadow-[0_0_10px_rgba(139,92,246,0.25)]'
                                  : assignedCode
                                  ? 'border-border/80 bg-background-card/90 text-slate-300'
                                  : 'border-border/50 bg-background/40 text-slate-500'
                              }`}
                            >
                              {isFilled && <Check className="h-3 w-3 stroke-[3]" />}
                              <span>{assignedCode || `B${idx + 1}`}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Último Caderno Estudado (apresentado no lugar dos botões) */}
                  <div className="flex flex-col items-start sm:items-end justify-center self-start sm:self-center shrink-0">
                    <span className="text-[11px] font-medium text-slate-400">
                      Último caderno estudado
                    </span>
                    <div className="mt-1 flex items-center gap-1.5">
                      {lastStudiedCode ? (
                        <>
                          <span className="rounded-md border border-primary/40 bg-primary/20 px-2 py-0.5 font-mono text-xs font-bold text-primary-light shadow-[0_0_8px_rgba(139,92,246,0.25)]">
                            {lastStudiedCode}
                          </span>
                          {topic && (
                            <span
                              className="max-w-[130px] sm:max-w-[200px] truncate text-xs font-medium text-slate-300"
                              title={topic}
                            >
                              {topic}
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="text-xs font-mono text-slate-500">—</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
