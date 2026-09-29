'use client';

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Play, Pause, CheckCircle2, RotateCcw, Clock, BookOpen } from 'lucide-react';
import { CycleSubject } from '@/types/database';
import { soundEffects } from '@/lib/audio';
import { useStudyContext } from '@/context/StudyContext';
import { SevenSegmentTimer } from './SevenSegmentTimer';

interface StudyTimerProps {
  currentSubject: CycleSubject | null;
  allSubjects: CycleSubject[];
  onSelectSubject: (subject: CycleSubject) => void;
  selectedNotebookId?: string;
  onSelectNotebook?: (notebookId: string) => void;
  onCompleteBlock: (
    durationSeconds: number,
    blocksCount: number,
    mode: 'countdown' | 'stopwatch'
  ) => void;
  soundEnabled: boolean;
}

export function StudyTimer({
  currentSubject,
  allSubjects,
  onSelectSubject,
  selectedNotebookId: propNotebookId,
  onSelectNotebook,
  onCompleteBlock,
  soundEnabled,
}: StudyTimerProps) {
  const {
    catalogNotebooks,
    getNextNotebookForSubject,
    activeStudyCycleNumber,
  } = useStudyContext();

  const blockMinutes = currentSubject?.block_minutes || 15;
  const [timeLeft, setTimeLeft] = useState<number>(blockMinutes * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [internalNotebookId, setInternalNotebookId] = useState<string>('');

  const activeNotebookId = propNotebookId ?? internalNotebookId;

  // Filtrar cadernos da matéria atualmente selecionada
  const subjectNotebooks = useMemo(() => {
    if (!currentSubject) return [];
    const code =
      currentSubject.code ||
      currentSubject.name.match(/\(([A-Z]+)\)/)?.[1] ||
      '';
    return catalogNotebooks.filter((nb) => nb.subject_code === code);
  }, [catalogNotebooks, currentSubject]);

  // Sincroniza o caderno da matéria selecionada com base no bloco atual ou no histórico de ciclos
  useEffect(() => {
    if (subjectNotebooks.length > 0) {
      const exists = subjectNotebooks.some((nb) => nb.id === activeNotebookId);
      if (!exists) {
        // Encontra o caderno adequado para o bloco em sequência
        const blockMins = currentSubject?.block_minutes || 15;
        const currentBlockIdx = Math.min(
          (currentSubject?.blocks || 4) - 1,
          Math.floor((currentSubject?.studied_minutes || 0) / blockMins)
        );
        const assignedCode = currentSubject?.assigned_notebooks?.[currentBlockIdx];

        let targetNb = subjectNotebooks[0];
        if (assignedCode) {
          const found = subjectNotebooks.find((nb) => {
            const code =
              nb.name.match(/\b(CA\d+)\b/i)?.[1]?.toUpperCase() ||
              `CA${String(nb.display_order).padStart(2, '0')}`;
            return code === assignedCode;
          });
          if (found) targetNb = found;
        } else if (currentBlockIdx > 0 && subjectNotebooks[currentBlockIdx]) {
          targetNb = subjectNotebooks[currentBlockIdx];
        } else if (currentBlockIdx === 0 && getNextNotebookForSubject && currentSubject) {
          // Se for o 1º bloco da matéria no ciclo atual, busca o próximo caderno na sequência histórica dos ciclos
          const sCode = currentSubject.code || currentSubject.name.match(/\(([A-Z]+)\)/)?.[1] || '';
          const nextSuggested = getNextNotebookForSubject(sCode, activeStudyCycleNumber);
          if (nextSuggested) {
            const foundInSubject = subjectNotebooks.find((nb) => nb.id === nextSuggested.id);
            if (foundInSubject) targetNb = foundInSubject;
          }
        }

        setInternalNotebookId(targetNb.id);
        onSelectNotebook?.(targetNb.id);
      }
    } else {
      setInternalNotebookId('');
    }
  }, [subjectNotebooks, activeNotebookId, currentSubject, onSelectNotebook, getNextNotebookForSubject, activeStudyCycleNumber]);

  // Atualiza duração padrão do bloco se a matéria mudar (NÃO depende de isRunning para não resetar no pause!)
  useEffect(() => {
    setIsRunning(false);
    const mins = currentSubject?.block_minutes || 15;
    setTimeLeft(mins * 60);
  }, [currentSubject?.id, currentSubject?.block_minutes]);

  // Concluir bloco
  const handleComplete = useCallback(() => {
    setIsRunning(false);

    if (soundEnabled) {
      soundEffects.playBlockComplete();
    }

    const totalSeconds = (currentSubject?.block_minutes || 15) * 60;
    const studiedSeconds = Math.max(0, totalSeconds - timeLeft) || totalSeconds;
    const blocksCount = currentSubject?.blocks || Math.max(1, Math.round(studiedSeconds / 900));

    onCompleteBlock(studiedSeconds, blocksCount, 'countdown');

    // Reseta para o próximo bloco
    setTimeLeft(totalSeconds);
  }, [currentSubject?.block_minutes, currentSubject?.blocks, onCompleteBlock, soundEnabled, timeLeft]);

  // Tick do cronômetro desacoplado para não recriar a cada segundo
  const handleCompleteRef = useRef(handleComplete);
  handleCompleteRef.current = handleComplete;

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          handleCompleteRef.current();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning]);

  // Alterna Iniciar / Pausar Cronômetro
  const handleToggleTimer = () => {
    setIsRunning((prev) => !prev);
  };

  // Reiniciar Cronômetro
  const handleRestartTimer = () => {
    setIsRunning(false);
    const mins = currentSubject?.block_minutes || 15;
    setTimeLeft(mins * 60);
  };

  // Formata MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <div className="w-full rounded-2xl border border-border bg-background-card p-5 sm:p-6 shadow-xl transition-all">
      {/* Header do Card */}
      <div className="flex items-center justify-between border-b border-border/60 pb-4">
        <div className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-primary-light" />
          <h2 className="text-sm sm:text-base font-semibold tracking-wide text-slate-100">
            Cronômetro
          </h2>
        </div>
      </div>

      {/* Seletor de Matéria e Caderno em Estudo */}
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Coluna 1: Matéria em Estudo */}
        <div className="rounded-xl border border-border/80 bg-background-elevated/40 p-3 flex flex-col justify-between">
          <div className="flex items-center gap-2 mb-2">
            <span
              className="h-2.5 w-2.5 rounded-full shrink-0"
              style={{ backgroundColor: currentSubject?.color || '#8B5CF6' }}
            />
            <span className="text-[11px] font-semibold text-slate-400">
              Matéria em estudo
            </span>
          </div>

          {allSubjects.length === 0 ? (
            <span className="text-xs text-amber-400">Nenhuma matéria no ciclo</span>
          ) : (
            <select
              value={currentSubject?.id || ''}
              onChange={(e) => {
                const found = allSubjects.find((s) => s.id === e.target.value);
                if (found) onSelectSubject(found);
              }}
              className="w-full rounded-lg border border-border bg-background-card px-3 py-2 text-xs font-semibold text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            >
              {allSubjects.map((s) => (
                <option key={s.id} value={s.id} className="bg-background-card text-white">
                  {s.name}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Coluna 2: Caderno em Estudo */}
        <div className="rounded-xl border border-border/80 bg-background-elevated/40 p-3 flex flex-col justify-between">
          <div className="flex items-center gap-2 mb-2">
            <BookOpen className="h-3.5 w-3.5 text-primary-light" />
            <span className="text-[11px] font-semibold text-slate-400">
              Caderno em estudo
            </span>
          </div>

          {subjectNotebooks.length === 0 ? (
            <span className="text-xs text-slate-500 py-2">Nenhum caderno cadastrado</span>
          ) : (
            <select
              value={activeNotebookId}
              onChange={(e) => {
                setInternalNotebookId(e.target.value);
                onSelectNotebook?.(e.target.value);
              }}
              className="w-full rounded-lg border border-border bg-background-card px-3 py-2 text-xs font-semibold text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary truncate"
            >
              {subjectNotebooks.map((nb) => {
                const hasCode = /CA\d+/i.test(nb.name);
                const label = hasCode
                  ? nb.name
                  : `CA${String(nb.display_order).padStart(2, '0')} - ${nb.name}`;
                return (
                  <option key={nb.id} value={nb.id} className="bg-background-card text-white">
                    {label}
                  </option>
                );
              })}
            </select>
          )}
        </div>
      </div>

      {/* Display Central do Timer (LED 7-Segmentos Laranja com Fundo Preto) */}
      <div className="mt-5 rounded-2xl border border-border/80 bg-black p-4 sm:p-5 flex items-center justify-center shadow-[inset_0_2px_15px_rgba(0,0,0,0.9)]">
        <SevenSegmentTimer value={formatTime(timeLeft)} />
      </div>

      {/* Ações Primárias */}
      <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-2.5">
        {/* 1. Iniciar / Pausar Cronômetro */}
        <button
          onClick={handleToggleTimer}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 px-2 text-xs font-bold text-white shadow-lg transition active:scale-[0.98] whitespace-nowrap ${
            isRunning
              ? 'bg-amber-600 hover:bg-amber-500 shadow-amber-600/30'
              : 'bg-primary hover:bg-primary-hover shadow-primary/30'
          }`}
        >
          {isRunning ? (
            <>
              <Pause className="h-3.5 w-3.5 fill-current shrink-0" />
              <span>Pausar Cronômetro</span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5 fill-current shrink-0" />
              <span>Iniciar Cronômetro</span>
            </>
          )}
        </button>

        {/* 2. Reiniciar Cronômetro */}
        <button
          onClick={handleRestartTimer}
          className="flex items-center justify-center gap-1.5 rounded-xl bg-primary hover:bg-primary-hover py-2.5 px-2 text-xs font-bold text-white shadow-lg shadow-primary/30 transition active:scale-[0.98] whitespace-nowrap"
        >
          <RotateCcw className="h-3.5 w-3.5 shrink-0" />
          <span>Reiniciar Cronômetro</span>
        </button>

        {/* 3. Concluir Bloco */}
        <button
          onClick={handleComplete}
          className="flex items-center justify-center gap-1.5 rounded-xl bg-success hover:bg-success-hover py-2.5 px-2 text-xs font-bold text-white shadow-lg shadow-success/25 transition active:scale-[0.98] whitespace-nowrap"
        >
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          <span>Concluir Bloco</span>
        </button>
      </div>
    </div>
  );
}
