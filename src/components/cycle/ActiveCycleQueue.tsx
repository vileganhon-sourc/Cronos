'use client';

import React, { useState } from 'react';
import { Check, Eye, EyeOff, Lock, RotateCw, BookOpen, Pencil } from 'lucide-react';
import { CycleSubject } from '@/types/database';
import { NotebookItem } from '@/data/initialNotebooks';
import { resolveSubjectCode, useStudyContext } from '@/context/StudyContext';
import { ChangeBlockNotebookModal } from '@/components/modals/ChangeBlockNotebookModal';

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
  notebooks = [],
  getLastStudiedNotebookForSubject,
}: ActiveCycleQueueProps) {
  const { assignNotebookToBlock, activeStudyCycleNumber } = useStudyContext();

  // Estado para Modal de Alteração de Caderno do Bloco
  const [editingBlock, setEditingBlock] = useState<{
    subject: CycleSubject;
    blockIndex: number;
    currentCode?: string | null;
  } | null>(null);

  // Filtro de matérias concluídas (HU-08)
  const filteredSubjects = subjects.filter((s) => {
    if (hideCompleted && s.studied_minutes >= s.allocated_minutes) {
      return false;
    }
    return true;
  });

  const totalSubjects = subjects.length;

  // Regra de Negócio: O ciclo é considerado iniciado quando possui minutos estudados e ainda não foi 100% concluído.
  const isCurrentCycleCompleted =
    subjects.length > 0 &&
    subjects.every((s) => s.studied_minutes >= s.allocated_minutes);
  const isCurrentCycleStarted =
    subjects.some((s) => s.studied_minutes > 0) && !isCurrentCycleCompleted;

  const handleSaveBlockNotebook = (blockIndex: number, notebookCode: string) => {
    if (!editingBlock) return;
    const targetCycleNum = activeCycleNumber || activeStudyCycleNumber;
    assignNotebookToBlock(targetCycleNum, editingBlock.subject.id, blockIndex, notebookCode);
    setEditingBlock(null);
  };

  return (
    <div className="w-full rounded-2xl border border-border bg-background-card p-4 sm:p-6 shadow-xl transition-all">
      {/* Topo do Elemento: Título 'Controle de Ciclos' com Ícone e Ações */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
        <div className="flex items-center gap-2">
          <RotateCw className="h-5 w-5 text-primary-light shrink-0" />
          <h2 className="text-base sm:text-lg font-bold tracking-wide text-slate-100">
            Controle de Ciclos
          </h2>
        </div>

        {/* Toggle Ocultar Concluídas (HU-08) */}
        <button
          onClick={onToggleHideCompleted}
          className="flex items-center gap-1.5 rounded-xl border border-border bg-background/60 px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:border-border-hover hover:text-white active:scale-95"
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
        <div className="mb-4 flex flex-wrap items-center gap-2 border-b border-border/60 pb-3.5 overflow-x-auto">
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
                className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition active:scale-95 whitespace-nowrap min-h-[36px] ${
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
                  <Check className="h-3.5 w-3.5 text-emerald-400 stroke-[3]" />
                ) : null}
              </button>
            );
          })}
        </div>
      )}

      {/* Dica de interação mobile */}
      <div className="mb-3 text-[11px] text-slate-400 flex items-center justify-between">
        <span>Toque na matéria para selecionar no cronômetro</span>
        <span className="hidden sm:inline-block text-primary-light">Dica: clique nos blocos concluídos para trocar o caderno</span>
      </div>

      {/* Lista de Cards de Matérias */}
      <div className="flex flex-col gap-3.5">
        {filteredSubjects.length === 0 ? (
          <div className="py-8 text-center text-sm text-slate-400">
            {totalSubjects === 0
              ? 'Nenhuma disciplina incluída neste ciclo. Configure em "Configurar Ciclos".'
              : 'Todas as matérias deste ciclo foram concluídas! 🎉'}
          </div>
        ) : (
          filteredSubjects.map((subject) => {
            const isPointer = subject.id === currentPointerId;
            const blockMins = subject.block_minutes || 15;
            const totalBlocks =
              subject.blocks || Math.max(1, Math.round(subject.allocated_minutes / blockMins));
            const completedBlocks = Math.min(
              totalBlocks,
              Math.floor(subject.studied_minutes / blockMins)
            );
            const percent =
              subject.allocated_minutes > 0
                ? Math.min(
                    100,
                    Math.round((subject.studied_minutes / subject.allocated_minutes) * 100)
                  )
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

            // Determina o último caderno estudado daquela disciplina (apenas se houver blocos concluídos neste ciclo ou anteriores)
            let lastStudiedCode: string | null = null;
            if (completedBlocks > 0) {
              lastStudiedCode =
                subject.assigned_notebooks?.[completedBlocks - 1] ||
                (getLastStudiedNotebookForSubject && sCode ? getLastStudiedNotebookForSubject(sCode, activeCycleNumber) : null);
            } else if (getLastStudiedNotebookForSubject && sCode) {
              lastStudiedCode = getLastStudiedNotebookForSubject(sCode, activeCycleNumber);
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
                className={`relative rounded-2xl border p-4 sm:p-5 transition-all duration-200 cursor-pointer ${
                  isPointer
                    ? 'border-primary bg-background-elevated/90 shadow-[0_0_20px_rgba(139,92,246,0.2)] ring-1 ring-primary/60'
                    : 'border-border bg-background/60 hover:border-border-hover hover:bg-background/80'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
                  {/* Informações da Matéria */}
                  <div className="flex items-start gap-3 min-w-0">
                    <span
                      className="mt-1 h-3.5 w-3.5 rounded-full shrink-0 shadow-sm"
                      style={{ backgroundColor: subject.color }}
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm sm:text-base font-bold text-white leading-tight">
                          {subject.name}
                        </h3>
                        {subject.is_revision && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                            Revisar
                          </span>
                        )}
                      </div>

                      <p className="mt-1 text-xs text-slate-300">
                        {formatDuration(subject.studied_minutes)} de{' '}
                        {formatDuration(subject.allocated_minutes)} ·{' '}
                        <strong className="text-emerald-400 font-bold">{percent}%</strong>
                      </p>

                      {/* Visualizador de Blocos com Cadernos Atribuídos (CLICÁVEIS APENAS PARA BLOCOS CONCLUÍDOS) */}
                      <div className="mt-3 flex items-center gap-1.5 flex-wrap">
                        {Array.from({ length: totalBlocks }).map((_, idx) => {
                          const isFilled = idx < completedBlocks;
                          const isCurrent = isPointer && idx === completedBlocks;
                          const assignedCode =
                            subject.assigned_notebooks?.[idx] ||
                            (isCurrent && selectedNotebookCode ? selectedNotebookCode : null);

                          return (
                            <button
                              key={idx}
                              type="button"
                              disabled={!isFilled}
                              onClick={(e) => {
                                e.stopPropagation();
                                if (!isFilled) return;
                                setEditingBlock({
                                  subject,
                                  blockIndex: idx,
                                  currentCode: assignedCode,
                                });
                              }}
                              title={
                                isFilled
                                  ? assignedCode
                                    ? `Bloco ${idx + 1}: ${assignedCode} (Clique para alterar o caderno)`
                                    : `Bloco ${idx + 1} Concluído (Clique para alterar o caderno)`
                                  : isCurrent
                                  ? `Bloco ${idx + 1} (Em andamento - selecione o caderno no cronômetro)`
                                  : `Bloco ${idx + 1} (Pendente)`
                              }
                              className={`group/blk relative h-7 sm:h-8 min-w-[42px] px-2 rounded-xl border flex items-center justify-center gap-1 text-xs font-mono font-bold transition-all select-none ${
                                isFilled
                                  ? 'border-primary bg-primary text-white shadow-[0_0_10px_rgba(139,92,246,0.35)] hover:brightness-110 cursor-pointer active:scale-95'
                                  : isCurrent
                                  ? 'border-primary/60 bg-primary/20 text-primary-light ring-1 ring-primary/40 shadow-[0_0_12px_rgba(139,92,246,0.2)] cursor-default opacity-90'
                                  : 'border-border/50 bg-background/40 text-slate-500 cursor-not-allowed opacity-50'
                              }`}
                            >
                              {isFilled && <Check className="h-3.5 w-3.5 stroke-[3] shrink-0" />}
                              <span>{assignedCode || `B${idx + 1}`}</span>
                              {isFilled && (
                                <span className="hidden group-hover/blk:inline-block ml-0.5 opacity-80">
                                  <Pencil className="h-2.5 w-2.5" />
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Último Caderno Estudado */}
                  <div className="flex flex-col items-start sm:items-end justify-center self-start sm:self-center shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-border/40 w-full sm:w-auto">
                    <span className="text-[11px] font-medium text-slate-400">
                      Último caderno estudado
                    </span>
                    <div className="mt-1 flex items-center gap-1.5 flex-wrap">
                      {lastStudiedCode ? (
                        <>
                          <span className="rounded-lg border border-primary/50 bg-primary/25 px-2.5 py-0.5 font-mono text-xs font-bold text-primary-light shadow-[0_0_10px_rgba(139,92,246,0.3)] flex items-center gap-1">
                            <span>{lastStudiedCode}</span>
                            {matchingNb?.pass_count && matchingNb.pass_count > 1 && (
                              <span className="bg-purple-500/30 text-purple-200 text-[9px] px-1 py-0.2 rounded border border-purple-400/40">
                                🔁 {matchingNb.pass_count}ª Pass
                              </span>
                            )}
                          </span>
                          {topic && (
                            <span
                              className="max-w-[180px] sm:max-w-[220px] truncate text-xs font-medium text-slate-200"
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

      {/* Modal de Alteração de Caderno do Bloco */}
      <ChangeBlockNotebookModal
        isOpen={Boolean(editingBlock)}
        onClose={() => setEditingBlock(null)}
        subject={editingBlock?.subject || null}
        blockIndex={editingBlock?.blockIndex || 0}
        currentAssignedCode={editingBlock?.currentCode}
        notebooks={notebooks}
        onSave={handleSaveBlockNotebook}
      />
    </div>
  );
}
