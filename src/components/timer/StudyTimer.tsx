'use client';

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Play, Pause, RotateCcw, Clock, BookOpen, CheckCircle, Flame } from 'lucide-react';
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
    mode: 'countdown' | 'stopwatch',
    notebookCode?: string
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
    studyMode,
  } = useStudyContext();

  const blockMinutes = currentSubject?.block_minutes || 15;
  const totalBlockSeconds = blockMinutes * 60;

  const [timeLeft, setTimeLeft] = useState<number>(totalBlockSeconds);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [internalNotebookId, setInternalNotebookId] = useState<string>('');

  const targetEndTimeRef = useRef<number | null>(null);
  const isProcessingRef = useRef<boolean>(false);
  const lastCompletedKeyRef = useRef<string | null>(null);
  const wakeLockRef = useRef<any>(null);
  const prevSubjectIdForResetRef = useRef<string | null>(null);
  const timeLeftRef = useRef(timeLeft);
  timeLeftRef.current = timeLeft;

  const subjectStats = useMemo(() => {
    if (!currentSubject) {
      return { todayMinutes: 0, weekMinutes: 0, monthMinutes: 0, totalMinutes: 0 };
    }
    const code = currentSubject.code || resolveSubjectCode(currentSubject.name, currentSubject.display_order);
    return getSubjectStudyStats(currentSubject.id, code);
  }, [currentSubject, getSubjectStudyStats]);

  const activeNotebookId = (propNotebookId && propNotebookId.trim() !== '') ? propNotebookId : internalNotebookId;

  const subjectNotebooks = useMemo(() => {
    if (!currentSubject) return [];
    const code = (
      currentSubject.code ||
      resolveSubjectCode(currentSubject.name, currentSubject.display_order)
    ).toUpperCase();
    const nbs = catalogNotebooks
      .filter((nb) => nb.subject_code.toUpperCase() === code)
      .sort((a, b) => (a.display_order || 0) - (b.display_order || 0));

    const unlockedCap = studyMode === 'pos_edital'
      ? 30
      : (evolutionState?.unlocked_notebooks_per_subject?.[code] || 5);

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
  }, [catalogNotebooks, currentSubject, evolutionState?.unlocked_notebooks_per_subject, studyMode]);

  const prevSubjectIdRef = useRef<string | null>(null);
  const prevBlockIdxRef = useRef<number | null>(null);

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

  // Conclui e persiste o bloco
  const handleComplete = useCallback(
    (explicitStudiedSeconds?: number, targetSubParam?: CycleSubject) => {
      const subjectToComplete = targetSubParam || currentSubject;
      if (!hasSubjects || !subjectToComplete) return;
      if (isProcessingRef.current) return;
      isProcessingRef.current = true;

      setIsRunning(false);
      targetEndTimeRef.current = null;
      lastCompletedKeyRef.current = `${subjectToComplete.id}_${Date.now()}`;

      if (typeof window !== 'undefined') {
        try {
          localStorage.removeItem('cronos_running_session');
        } catch {}
      }

      const totalSeconds = (subjectToComplete.block_minutes || 15) * 60;
      const studiedSeconds =
        explicitStudiedSeconds !== undefined
          ? Math.max(1, Math.min(totalSeconds, explicitStudiedSeconds))
          : Math.max(1, totalSeconds - timeLeftRef.current);

      const minutesStudied = Math.max(1, Math.round(studiedSeconds / 60));
      const roundMinutes = subjectToComplete.studied_minutes || 0;
      const willCompleteSubject =
        roundMinutes + minutesStudied >= subjectToComplete.allocated_minutes;

      if (soundEnabled && !willCompleteSubject) {
        soundEffects.playBlockComplete();
      }

      triggerVibration([400, 200, 400, 200, 600]);

      const activeNotebookCode = activeNb
        ? activeNb.name.match(/\b(CA\d+)\b/i)?.[1]?.toUpperCase() ||
          `CA${String(activeNb.display_order).padStart(2, '0')}`
        : undefined;

      sendTimerNotification(
        '⏰ Bloco Finalizado!',
        `${subjectToComplete.name}${activeNotebookCode ? ` • Caderno ${activeNotebookCode}` : ''} (+${minutesStudied}m contabilizados)`
      );

      // Registra estritamente 1 bloco concluído passando o código exato do caderno
      const blocksCount = Math.max(1, Math.round(studiedSeconds / totalSeconds));
      onCompleteBlock(studiedSeconds, blocksCount, 'countdown', activeNotebookCode);

      // Reinicia mostrador para o próximo bloco da matéria
      setTimeLeft(totalSeconds);

      setTimeout(() => {
        isProcessingRef.current = false;
      }, 600);
    },
    [hasSubjects, currentSubject, onCompleteBlock, soundEnabled, activeNb]
  );

  const handleCompleteRef = useRef(handleComplete);
  handleCompleteRef.current = handleComplete;

  // Só reinicia o cronómetro se a disciplina mudar ativamente (evita apagar sessões no reload)
  useEffect(() => {
    if (prevSubjectIdForResetRef.current && prevSubjectIdForResetRef.current !== currentSubject?.id) {
      setIsRunning(false);
      targetEndTimeRef.current = null;
      if (typeof window !== 'undefined') {
        try {
          localStorage.removeItem('cronos_running_session');
        } catch {}
      }
      const mins = currentSubject?.block_minutes || 15;
      setTimeLeft(mins * 60);
    }
    prevSubjectIdForResetRef.current = currentSubject?.id || null;
  }, [currentSubject?.id, currentSubject?.block_minutes]);

  // Recupera qualquer sessão ativa ou expirada de localStorage (Universal)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const savedSessionStr = localStorage.getItem('cronos_running_session');
      if (savedSessionStr) {
        const session = JSON.parse(savedSessionStr);
        if (session && session.subjectId && session.targetEndTime) {
          const matchingSub = allSubjects.find((s) => s.id === session.subjectId);
          if (matchingSub) {
            const now = Date.now();
            if (session.targetEndTime > now) {
              if (currentSubject?.id !== matchingSub.id) {
                onSelectSubject(matchingSub);
              }
              targetEndTimeRef.current = session.targetEndTime;
              setTimeLeft(Math.max(1, Math.ceil((session.targetEndTime - now) / 1000)));
              setIsRunning(true);
            } else {
              localStorage.removeItem('cronos_running_session');
              targetEndTimeRef.current = null;
              const totalSecs = (matchingSub.block_minutes || 15) * 60;
              handleCompleteRef.current(totalSecs, matchingSub);
            }
          }
        }
      }
    } catch {}
  }, [allSubjects, currentSubject?.id, onSelectSubject]);

  // Gestão da Screen Wake Lock API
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

  // Loop de contagem estável baseado em Delta de tempo real
  useEffect(() => {
    if (!isRunning || !hasSubjects || !currentSubject) {
      return;
    }

    if (!targetEndTimeRef.current) {
      targetEndTimeRef.current = Date.now() + timeLeftRef.current * 1000;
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
  }, [isRunning, hasSubjects, currentSubject, requestWakeLock]);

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

      const totalSecs = (currentSubject?.block_minutes || 15) * 60;
      const initialSeconds = timeLeft > 0 ? timeLeft : totalSecs;

      if (timeLeft <= 0) {
        setTimeLeft(totalSecs);
      }

      targetEndTimeRef.current = Date.now() + initialSeconds * 1000;
      setIsRunning(true);
    }
  };

  // Conclusão manual do tempo decorrido até ao momento
  const handleManualComplete = () => {
    if (!hasSubjects || !currentSubject) return;
    const totalSeconds = (currentSubject.block_minutes || 15) * 60;
    const elapsedSeconds = Math.max(1, totalSeconds - timeLeft);
    handleComplete(elapsedSeconds);
  };

  // Reiniciar Cronómetro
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

  const hasElapsed = timeLeft < totalBlockSeconds;

  return (
    <div className="w-full rounded-2xl border border-border bg-background-card p-5 sm:p-6 shadow-xl transition-all">
      {/* Header do Card com Status do Modo */}
      <div className="border-b border-border/60 pb-3.5 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-primary-light" />
            <h2 className="text-sm sm:text-base font-semibold tracking-wide text-slate-100">
              Cronômetro
            </h2>
          </div>
          {studyMode === 'pos_edital' ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30 shadow-[0_0_10px_rgba(245,158,11,0.2)]">
              <Flame className="h-3.5 w-3.5 text-orange-400" />
              <span>Modo Pós-Edital</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold text-slate-400 bg-background-elevated border border-border">
              <span>Modo Evolução</span>
            </span>
          )}
        </div>

        {/* Card Dinâmico de Reta Final no Cronômetro */}
        {studyMode === 'pos_edital' && (
          <div className="flex items-center justify-between rounded-xl border border-orange-500/30 bg-gradient-to-r from-orange-500/15 via-orange-500/5 to-transparent px-3 py-2 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-bold text-orange-300 truncate">
                🎯 {evolutionState?.exam_target_name || 'Concurso Alvo'}
              </span>
            </div>
            {evolutionState?.exam_date ? (
              <span className="text-[10px] font-black px-2 py-0.5 rounded bg-orange-500/25 text-orange-200 border border-orange-500/40 shrink-0">
                {(() => {
                  const target = new Date(evolutionState.exam_date);
                  target.setHours(0, 0, 0, 0);
                  const now = new Date();
                  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                  const diff = Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                  if (diff < 0) return 'Prova Realizada';
                  if (diff === 0) return 'É hoje!';
                  return `${diff} dias p/ prova`;
                })()}
              </span>
            ) : (
              <a
                href="/controle-aprendizado"
                className="text-[10px] font-bold text-amber-400 hover:underline shrink-0"
              >
                Definir data
              </a>
            )}
          </div>
        )}
      </div>

      {/* Seletores Mobile-Friendly (Touch Target >= 44px) */}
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
            <span className="text-xs text-amber-400 py-2">Nenhuma matéria no ciclo</span>
          ) : (
            <select
              value={currentSubject?.id || ''}
              onChange={(e) => {
                const found = allSubjects.find((s) => s.id === e.target.value);
                if (found) onSelectSubject(found);
              }}
              className="w-full rounded-xl border border-border bg-background-card px-3 py-2.5 min-h-[44px] text-xs sm:text-sm font-semibold text-white focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition"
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
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <BookOpen className="h-3.5 w-3.5 text-primary-light" />
              <span className="text-[11px] font-semibold text-slate-400">
                Caderno em estudo
              </span>
            </div>
            {studyMode === 'pos_edital' ? (
              <span className="text-[10px] font-bold text-orange-400 bg-orange-500/10 px-1.5 py-0.5 rounded border border-orange-500/30">
                30 liberados
              </span>
            ) : (
              <span className="text-[10px] font-mono text-slate-400">
                {subjectNotebooks.length}/30 cad
              </span>
            )}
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
              className="w-full rounded-xl border bg-background-card px-3 py-2.5 min-h-[44px] text-xs sm:text-sm font-semibold focus:outline-none focus:ring-1 truncate text-white border-border focus:border-primary focus:ring-primary transition"
            >
              {subjectNotebooks.map((nb) => {
                const hasCode = /CA\d+/i.test(nb.name);
                const label = hasCode
                  ? nb.name
                  : `CA${String(nb.display_order).padStart(2, '0')} - ${nb.name}`;

                return (
                  <option key={nb.id} value={nb.id} className="bg-background-card text-slate-200">
                    {label}
                  </option>
                );
              })}
            </select>
          )}
        </div>
      </div>

      {/* Display do Cronômetro */}
      <div className="mt-5 rounded-2xl border border-border/80 bg-black p-4 sm:p-5 flex items-center justify-center shadow-[inset_0_2px_15px_rgba(0,0,0,0.9)]">
        <SevenSegmentTimer value={formatTime(timeLeft)} />
      </div>

      {/* Ações Mobile-First (Thumb Zone Otimizada) */}
      <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-2.5">
        {/* Botão Hero Principal: Linha inteira no mobile (col-span-2) e 1 coluna no desktop */}
        <button
          onClick={handleToggleTimer}
          disabled={!hasSubjects}
          className={`col-span-2 sm:col-span-1 flex items-center justify-center gap-2 rounded-xl py-3.5 sm:py-3 px-4 text-sm font-bold text-white shadow-lg transition active:scale-[0.98] min-h-[48px] disabled:opacity-40 disabled:cursor-not-allowed ${
            isRunning
              ? 'bg-amber-600 hover:bg-amber-500 shadow-amber-600/30'
              : 'bg-primary hover:bg-primary-hover shadow-primary/30'
          }`}
        >
          {isRunning ? (
            <>
              <Pause className="h-4 w-4 fill-current shrink-0" />
              <span>Pausar</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4 fill-current shrink-0" />
              <span>Iniciar Bloco</span>
            </>
          )}
        </button>

        {/* Botão Secundário: Concluir Bloco */}
        <button
          onClick={handleManualComplete}
          disabled={!hasSubjects || (!hasElapsed && !isRunning)}
          className="flex items-center justify-center gap-1.5 sm:gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 py-3 px-2 sm:px-3 text-xs sm:text-sm font-bold text-white shadow-lg shadow-emerald-600/20 transition active:scale-[0.98] min-h-[44px] disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <CheckCircle className="h-4 w-4 shrink-0" />
          <span>Concluir</span>
        </button>

        {/* Botão Secundário: Reiniciar */}
        <button
          onClick={handleRestartTimer}
          disabled={!hasSubjects}
          className="flex items-center justify-center gap-1.5 sm:gap-2 rounded-xl bg-background-elevated hover:bg-background-elevated/80 border border-border py-3 px-2 sm:px-3 text-xs sm:text-sm font-bold text-slate-200 shadow-md transition active:scale-[0.98] min-h-[44px] disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <RotateCcw className="h-4 w-4 shrink-0 text-slate-400" />
          <span>Reiniciar</span>
        </button>
      </div>

      {/* Painel de Estatísticas Otimizado para Mobile */}
      {currentSubject && (
        <div className="mt-4 pt-3.5 border-t border-border/60">
          <div className="flex items-center justify-between gap-2 mb-2 px-0.5">
            <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-primary-light" />
              <span>Horas Estudadas • <strong className="text-slate-200 font-bold">{currentSubject.name}</strong></span>
            </span>
          </div>

          <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
            <div className="flex flex-col items-center justify-center rounded-xl bg-background/50 border border-border/70 py-2 px-1 text-center min-w-0">
              <span className="text-[10px] text-slate-400 font-medium">Hoje</span>
              <span className="text-xs sm:text-sm font-bold font-mono text-emerald-400 truncate w-full">
                {formatMinutesFriendly(subjectStats.todayMinutes)}
              </span>
            </div>
            <div className="flex flex-col items-center justify-center rounded-xl bg-background/50 border border-border/70 py-2 px-1 text-center min-w-0">
              <span className="text-[10px] text-slate-400 font-medium">Semana</span>
              <span className="text-xs sm:text-sm font-bold font-mono text-primary-light truncate w-full">
                {formatMinutesFriendly(subjectStats.weekMinutes)}
              </span>
            </div>
            <div className="flex flex-col items-center justify-center rounded-xl bg-background/50 border border-border/70 py-2 px-1 text-center min-w-0">
              <span className="text-[10px] text-slate-400 font-medium">Mês</span>
              <span className="text-xs sm:text-sm font-bold font-mono text-slate-200 truncate w-full">
                {formatMinutesFriendly(subjectStats.monthMinutes)}
              </span>
            </div>
            <div className="flex flex-col items-center justify-center rounded-xl bg-background/50 border border-border/70 py-2 px-1 text-center min-w-0">
              <span className="text-[10px] text-slate-400 font-medium">Total</span>
              <span className="text-xs sm:text-sm font-bold font-mono text-amber-300 truncate w-full">
                {formatMinutesFriendly(subjectStats.totalMinutes)}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
