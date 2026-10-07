'use client';

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Play, Pause, RotateCcw, Clock, BookOpen } from 'lucide-react';
import { CycleSubject } from '@/types/database';
import { soundEffects, triggerVibration, requestNotificationPermission, sendTimerNotification } from '@/lib/audio';
import { useStudyContext, resolveSubjectCode } from '@/context/StudyContext';
import { formatMinutesFriendly } from '@/lib/formatTime';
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
    getSubjectStudyStats,
    evolutionState,
    learningRecords,
  } = useStudyContext();

  const blockMinutes = currentSubject?.block_minutes || 15;
  const [timeLeft, setTimeLeft] = useState<number>(blockMinutes * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [internalNotebookId, setInternalNotebookId] = useState<string>('');

  const targetEndTimeRef = useRef<number | null>(null);
  const isProcessingRef = useRef<boolean>(false);
  const lastCompletedKeyRef = useRef<string | null>(null);
  const wakeLockRef = useRef<any>(null);

  const subjectStats = useMemo(() => {
    if (!currentSubject) {
      return { todayMinutes: 0, weekMinutes: 0, monthMinutes: 0, totalMinutes: 0 };
    }
    const code = currentSubject.code || resolveSubjectCode(currentSubject.name, currentSubject.display_order);
    return getSubjectStudyStats(currentSubject.id, code);
  }, [currentSubject, getSubjectStudyStats]);

  const activeNotebookId = (propNotebookId && propNotebookId.trim() !== '') ? propNotebookId : internalNotebookId;

  // Filtrar cadernos da matéria atualmente selecionada
  const subjectNotebooks = useMemo(() => {
    if (!currentSubject) return [];
    const code = (
      currentSubject.code ||
      resolveSubjectCode(currentSubject.name, currentSubject.display_order)
    ).toUpperCase();
    const nbs = catalogNotebooks
      .filter((nb) => nb.subject_code.toUpperCase() === code)
      .sort((a, b) => (a.display_order || 0) - (b.display_order || 0));

    const unlockedCap = evolutionState?.unlocked_notebooks_per_subject?.[code] || 5;

    if (
      Array.isArray(currentSubject.selected_notebook_ids) &&
      currentSubject.selected_notebook_ids.length > 0
    ) {
      const filtered = nbs.filter((nb) =>
        currentSubject.selected_notebook_ids!.includes(nb.id) ||
        ((nb.display_order || 0) <= unlockedCap)
      );
      if (filtered.length > 0) return filtered;
    }

    return nbs.slice(0, unlockedCap);
  }, [catalogNotebooks, currentSubject, evolutionState?.unlocked_notebooks_per_subject]);

  const prevSubjectIdRef = useRef<string | null>(null);
  const prevBlockIdxRef = useRef<number | null>(null);

  // Sincroniza caderno com o bloco ativo
  useEffect(() => {
    if (!currentSubject || subjectNotebooks.length === 0) {
      setInternalNotebookId('');
      return;
    }

    const blockMins = currentSubject.block_minutes || 15;
    const roundMinutes = currentSubject.studied_minutes || 0;
    const currentBlockIdx = Math.floor(roundMinutes / blockMins);

    const isSubjectChanged = prevSubjectIdRef.current !== currentSubject.id;
    const isBlockChanged = prevBlockIdxRef.current !== currentBlockIdx;
    prevSubjectIdRef.current = currentSubject.id;
    prevBlockIdxRef.current = currentBlockIdx;

    const exists = subjectNotebooks.some((nb) => nb.id === activeNotebookId);
    const assignedCode = currentSubject.assigned_notebooks?.[currentBlockIdx];

    if (isSubjectChanged || isBlockChanged || !exists) {
      let targetNb: (typeof subjectNotebooks)[0] | undefined;

      if (assignedCode) {
        targetNb = subjectNotebooks.find((nb) => {
          const code =
            nb.name.match(/\b(CA\d+)\b/i)?.[1]?.toUpperCase() ||
            `CA${String(nb.display_order).padStart(2, '0')}`;
          return code === assignedCode;
        });
      }

      if (!targetNb && !isSubjectChanged && exists) {
        const currentActiveNb = subjectNotebooks.find((nb) => nb.id === activeNotebookId);
        if (currentActiveNb) {
          const isConcluded =
            currentActiveNb.is_completed ||
            (currentActiveNb.questions_count > 0 &&
              (currentActiveNb.questions_solved || 0) >= currentActiveNb.questions_count) ||
            (currentActiveNb.accuracy_percentage !== undefined && currentActiveNb.accuracy_percentage > 0) ||
            Boolean(currentActiveNb.pass_history && currentActiveNb.pass_history.length > 0) ||
            learningRecords.some((r) => r.notebook_id === currentActiveNb.id);
          if (!isConcluded) {
            targetNb = currentActiveNb;
          }
        }
      }

      if (!targetNb && getNextNotebookForSubject && currentSubject) {
        const sCode = currentSubject.code || resolveSubjectCode(currentSubject.name, currentSubject.display_order);
        const nextSuggested = getNextNotebookForSubject(sCode, activeStudyCycleNumber);
        if (nextSuggested) {
          const foundInSubject = subjectNotebooks.find((nb) => nb.id === nextSuggested.id);
          if (foundInSubject) targetNb = foundInSubject;
        }
      }

      if (!targetNb) {
        targetNb = subjectNotebooks[0];
      }

      if (targetNb) {
        setInternalNotebookId(targetNb.id);
        onSelectNotebook?.(targetNb.id);
      }
    }
  }, [
    subjectNotebooks,
    activeNotebookId,
    currentSubject,
    onSelectNotebook,
    getNextNotebookForSubject,
    activeStudyCycleNumber,
    learningRecords,
  ]);

  const activeNb = useMemo(
    () => subjectNotebooks.find((nb) => nb.id === activeNotebookId),
    [subjectNotebooks, activeNotebookId]
  );

  const hasSubjects = Boolean(currentSubject && allSubjects.length > 0);

  // Concluir bloco e avançar exatamente 1 bloco
  const handleComplete = useCallback((explicitStudiedSeconds?: number) => {
    if (!hasSubjects || !currentSubject) return;
    if (isProcessingRef.current) return;
    isProcessingRef.current = true;

    setIsRunning(false);
    targetEndTimeRef.current = null;
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem('cronos_running_session');
      } catch {}
    }

    const totalSeconds = (currentSubject?.block_minutes || 15) * 60;
    const studiedSeconds = explicitStudiedSeconds !== undefined
      ? Math.max(1, Math.min(totalSeconds, explicitStudiedSeconds))
      : totalSeconds;

    const minutesStudied = Math.max(1, Math.round(studiedSeconds / 60));
    const roundMinutes = currentSubject.studied_minutes || 0;
    const willCompleteSubject = (roundMinutes + minutesStudied) >= currentSubject.allocated_minutes;

    if (soundEnabled && !willCompleteSubject) {
      soundEffects.playBlockComplete();
    }

    triggerVibration([400, 200, 400, 200, 600]);

    const activeNotebookCode = activeNb
      ? (activeNb.name.match(/\b(CA\d+)\b/i)?.[1]?.toUpperCase() || `CA${String(activeNb.display_order).padStart(2, '0')}`)
      : '';

    sendTimerNotification(
      '⏰ Bloco Finalizado!',
      `${currentSubject.name}${activeNotebookCode ? ` • Caderno ${activeNotebookCode}` : ''} (+${minutesStudied}m contabilizados)`
    );

    // CORREÇÃO: Registra a quantidade de blocos concluídos nesta sessão (sempre 1 no modo regressivo)
    const blocksCount = Math.max(1, Math.round(studiedSeconds / totalSeconds));
    onCompleteBlock(studiedSeconds, blocksCount, 'countdown');

    // Reseta o display para o próximo bloco nominal
    setTimeLeft(totalSeconds);

    setTimeout(() => {
      isProcessingRef.current = false;
    }, 600);
  }, [hasSubjects, currentSubject, onCompleteBlock, soundEnabled, activeNb]);

  const handleCompleteRef = useRef(handleComplete);
  handleCompleteRef.current = handleComplete;

  // Atualiza tempo padrão caso a matéria mude
  useEffect(() => {
    setIsRunning(false);
    targetEndTimeRef.current = null;
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem('cronos_running_session');
      } catch {}
    }
    const mins = currentSubject?.block_minutes || 15;
    setTimeLeft(mins * 60);
  }, [currentSubject?.id, currentSubject?.block_minutes]);

  // Recupera sessão ativa de localStorage na montagem
  useEffect(() => {
    if (typeof window === 'undefined' || !currentSubject) return;
    try {
      const savedSessionStr = localStorage.getItem('cronos_running_session');
      if (savedSessionStr) {
        const session = JSON.parse(savedSessionStr);
        if (session && session.subjectId === currentSubject.id && session.targetEndTime) {
          const now = Date.now();
          if (session.targetEndTime > now) {
            targetEndTimeRef.current = session.targetEndTime;
            setTimeLeft(Math.max(1, Math.ceil((session.targetEndTime - now) / 1000)));
            setIsRunning(true);
          } else {
            // CORREÇÃO: O bloco finalizou enquanto o navegador estava suspenso. Computa a conclusão do bloco.
            localStorage.removeItem('cronos_running_session');
            targetEndTimeRef.current = null;
            const totalSeconds = (currentSubject.block_minutes || 15) * 60;
            handleCompleteRef.current(totalSeconds);
          }
        }
      }
    } catch {}
  }, [currentSubject?.id]);

  // Gerenciamento seguro da Screen Wake Lock API
  const requestWakeLock = useCallback(async () => {
    if (typeof navigator !== 'undefined' && 'wakeLock' in navigator && isRunning) {
      try {
        if (!wakeLockRef.current || wakeLockRef.current.released) {
          wakeLockRef.current = await (navigator as any).wakeLock.request('screen');
        }
      } catch {}
    }
  }, [isRunning]);

  const releaseWakeLock = useCallback(async () => {
    if (wakeLockRef.current && typeof wakeLockRef.current.release === 'function') {
      try {
        await wakeLockRef.current.release();
      } catch {}
      wakeLockRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (isRunning) {
      requestWakeLock();
    } else {
      releaseWakeLock();
    }
    return () => {
      releaseWakeLock();
    };
  }, [isRunning, requestWakeLock, releaseWakeLock]);

  // Loop de contagem e verificação com timestamp de hardware
  useEffect(() => {
    if (!isRunning || !hasSubjects || !currentSubject) {
      targetEndTimeRef.current = null;
      if (typeof window !== 'undefined') {
        try {
          localStorage.removeItem('cronos_running_session');
        } catch {}
      }
      return;
    }

    if (!targetEndTimeRef.current) {
      targetEndTimeRef.current = Date.now() + timeLeft * 1000;
    }

    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(
          'cronos_running_session',
          JSON.stringify({
            targetEndTime: targetEndTimeRef.current,
            subjectId: currentSubject.id,
            blockMinutes: currentSubject.block_minutes || 15,
            startedAt: Date.now(),
          })
        );
      } catch {}
    }

    const checkElapsed = () => {
      if (!targetEndTimeRef.current || isProcessingRef.current) return;
      const now = Date.now();
      const remaining = Math.max(0, Math.ceil((targetEndTimeRef.current - now) / 1000));

      if (remaining <= 0) {
        const sessionKey = `${currentSubject.id}_${targetEndTimeRef.current}`;
        if (lastCompletedKeyRef.current === sessionKey) return;
        lastCompletedKeyRef.current = sessionKey;

        targetEndTimeRef.current = null;
        setTimeLeft(0);
        const totalSecs = (currentSubject.block_minutes || 15) * 60;
        handleCompleteRef.current(totalSecs);
      } else {
        setTimeLeft(remaining);
      }
    };

    let worker: Worker | null = null;
    let workerUrl: string | null = null;
    let interval: NodeJS.Timeout | null = null;

    try {
      const workerBlob = new Blob(
        [
          `let timer = null;
           self.onmessage = function(e) {
             if (e.data === 'start') {
               if (timer) clearInterval(timer);
               timer = setInterval(() => self.postMessage('tick'), 500);
             } else if (e.data === 'stop') {
               if (timer) clearInterval(timer);
               timer = null;
             }
           };`,
        ],
        { type: 'application/javascript' }
      );
      workerUrl = URL.createObjectURL(workerBlob);
      worker = new Worker(workerUrl);
      worker.onmessage = () => {
        checkElapsed();
      };
      worker.postMessage('start');
    } catch {
      interval = setInterval(checkElapsed, 500);
    }

    // Ao desbloquear o celular ou focar a aba, sincroniza e readquire o Wake Lock
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        checkElapsed();
        requestWakeLock();
        soundEffects.init();
        soundEffects.checkPending();
      }
    };

    const onWindowFocus = () => {
      checkElapsed();
      requestWakeLock();
      soundEffects.init();
      soundEffects.checkPending();
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('focus', onWindowFocus);

    return () => {
      if (worker) {
        worker.postMessage('stop');
        worker.terminate();
      }
      if (workerUrl) {
        URL.revokeObjectURL(workerUrl);
      }
      if (interval) {
        clearInterval(interval);
      }
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('focus', onWindowFocus);
    };
  // CORREÇÃO: Dependências estáveis para não desmontar o timer em atualizações internas de estatísticas
  }, [isRunning, hasSubjects, currentSubject?.id, currentSubject?.block_minutes, requestWakeLock]);

  // Alterna Iniciar / Pausar
  const handleToggleTimer = () => {
    if (!hasSubjects) return;

    if (isRunning) {
      setIsRunning(false);
      targetEndTimeRef.current = null;
      if (typeof window !== 'undefined') {
        try {
          localStorage.removeItem('cronos_running_session');
        } catch {}
      }
    } else {
      soundEffects.init();
      requestNotificationPermission();

      // CORREÇÃO: Se o timer estiver zerado, reinicia com a duração nominal do bloco
      const totalSecs = (currentSubject?.block_minutes || 15) * 60;
      const initialSeconds = timeLeft > 0 ? timeLeft : totalSecs;

      if (timeLeft <= 0) {
        setTimeLeft(totalSecs);
      }

      targetEndTimeRef.current = Date.now() + initialSeconds * 1000;
      setIsRunning(true);
    }
  };

  // Reiniciar Cronômetro
  const handleRestartTimer = () => {
    if (!hasSubjects) return;
    setIsRunning(false);
    targetEndTimeRef.current = null;
    lastCompletedKeyRef.current = null;
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem('cronos_running_session');
      } catch {}
    }
    const mins = currentSubject?.block_minutes || 15;
    setTimeLeft(mins * 60);
  };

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
        <div className="rounded-xl border border-border/80 bg-background-elevated/40 p-3 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-full shrink-0"
                style={{ backgroundColor: currentSubject?.color || '#8B5CF6' }}
              />
              <span className="text-[11px] font-semibold text-slate-400">
                Matéria em estudo
              </span>
            </div>
            {currentSubject?.is_revision && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30">
                Revisar
              </span>
            )}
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
              style={{
                color:
                  activeNb &&
                  (activeNb.is_completed ||
                    (activeNb.questions_count > 0 &&
                      (activeNb.questions_solved || 0) >= activeNb.questions_count) ||
                    (activeNb.accuracy_percentage !== undefined && activeNb.accuracy_percentage > 0) ||
                    Boolean(activeNb.pass_history && activeNb.pass_history.length > 0) ||
                    learningRecords.some((r) => r.notebook_id === activeNb.id))
                    ? '#34D399'
                    : '#FFFFFF',
              }}
              className={`w-full rounded-lg border bg-background-card px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-1 truncate transition-colors ${
                activeNb &&
                (activeNb.is_completed ||
                  (activeNb.questions_count > 0 &&
                    (activeNb.questions_solved || 0) >= activeNb.questions_count) ||
                  (activeNb.accuracy_percentage !== undefined && activeNb.accuracy_percentage > 0) ||
                  Boolean(activeNb.pass_history && activeNb.pass_history.length > 0) ||
                  learningRecords.some((r) => r.notebook_id === activeNb.id))
                  ? 'text-emerald-400 border-emerald-500/50 focus:border-emerald-400 focus:ring-emerald-400'
                  : 'text-white border-border focus:border-primary focus:ring-primary'
              }`}
            >
              {subjectNotebooks.map((nb) => {
                const hasCode = /CA\d+/i.test(nb.name);
                const label = hasCode
                  ? nb.name
                  : `CA${String(nb.display_order).padStart(2, '0')} - ${nb.name}`;

                const solved = nb.questions_solved || 0;
                const count = nb.questions_count || 100;
                const latestRec = learningRecords.find((r) => r.notebook_id === nb.id);
                const accuracy = latestRec?.accuracy_percentage ?? nb.accuracy_percentage;
                const passNum = latestRec?.pass_number ?? nb.pass_count ?? 1;
                const isConcluded =
                  nb.is_completed ||
                  (count > 0 && solved >= count) ||
                  accuracy !== undefined ||
                  Boolean(nb.pass_history && nb.pass_history.length > 0);

                const optionLabel =
                  accuracy !== undefined
                    ? `${label} (${accuracy.toFixed(0)}% • ${passNum}ª Pass)`
                    : isConcluded
                    ? `${label} (Concluído)`
                    : label;

                return (
                  <option
                    key={nb.id}
                    value={nb.id}
                    className={`bg-background-card ${
                      isConcluded ? 'text-emerald-400 font-medium' : 'text-slate-200'
                    }`}
                    style={{ color: isConcluded ? '#34D399' : '#E2E8F0' }}
                  >
                    {optionLabel}
                  </option>
                );
              })}
            </select>
          )}
        </div>
      </div>

      {/* Display do Timer (Sete Segmentos) */}
      <div className="mt-5 rounded-2xl border border-border/80 bg-black p-4 sm:p-5 flex items-center justify-center shadow-[inset_0_2px_15px_rgba(0,0,0,0.9)]">
        <SevenSegmentTimer value={formatTime(timeLeft)} />
      </div>

      {/* Controles de Ação */}
      <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <button
          onClick={handleToggleTimer}
          disabled={!hasSubjects}
          className={`flex items-center justify-center gap-2 rounded-xl py-3 px-3 text-xs sm:text-sm font-bold text-white shadow-lg transition active:scale-[0.98] whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none disabled:shadow-none ${
            isRunning
              ? 'bg-amber-600 hover:bg-amber-500 shadow-amber-600/30'
              : 'bg-primary hover:bg-primary-hover shadow-primary/30'
          }`}
        >
          {isRunning ? (
            <>
              <Pause className="h-4 w-4 fill-current shrink-0" />
              <span>Pausar Cronômetro</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4 fill-current shrink-0" />
              <span>Iniciar Cronômetro</span>
            </>
          )}
        </button>

        <button
          onClick={handleRestartTimer}
          disabled={!hasSubjects}
          className="flex items-center justify-center gap-2 rounded-xl bg-background-elevated hover:bg-background-elevated/80 border border-border py-3 px-3 text-xs sm:text-sm font-bold text-slate-200 shadow-md transition active:scale-[0.98] whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none disabled:shadow-none"
        >
          <RotateCcw className="h-4 w-4 shrink-0 text-slate-400" />
          <span>Reiniciar Cronômetro</span>
        </button>
      </div>

      {/* Painel de Horas Estudadas */}
      {currentSubject && (
        <div className="mt-4 pt-3.5 border-t border-border/60">
          <div className="flex items-center justify-between gap-2 mb-2 px-0.5">
            <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-primary-light" />
              <span>Horas Estudadas • <strong className="text-slate-200 font-bold">{currentSubject.name}</strong></span>
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2">
            <div className="flex flex-col items-center justify-center rounded-xl bg-background/50 border border-border/70 py-2 px-1">
              <span className="text-[10px] text-slate-400 font-medium">Hoje</span>
              <span className="text-xs sm:text-sm font-bold font-mono text-emerald-400">
                {formatMinutesFriendly(subjectStats.todayMinutes)}
              </span>
            </div>
            <div className="flex flex-col items-center justify-center rounded-xl bg-background/50 border border-border/70 py-2 px-1">
              <span className="text-[10px] text-slate-400 font-medium">Semana</span>
              <span className="text-xs sm:text-sm font-bold font-mono text-primary-light">
                {formatMinutesFriendly(subjectStats.weekMinutes)}
              </span>
            </div>
            <div className="flex flex-col items-center justify-center rounded-xl bg-background/50 border border-border/70 py-2 px-1">
              <span className="text-[10px] text-slate-400 font-medium">Mês</span>
              <span className="text-xs sm:text-sm font-bold font-mono text-slate-200">
                {formatMinutesFriendly(subjectStats.monthMinutes)}
              </span>
            </div>
            <div className="flex flex-col items-center justify-center rounded-xl bg-background/50 border border-border/70 py-2 px-1">
              <span className="text-[10px] text-slate-400 font-medium">Total</span>
              <span className="text-xs sm:text-sm font-bold font-mono text-amber-300">
                {formatMinutesFriendly(subjectStats.totalMinutes)}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
