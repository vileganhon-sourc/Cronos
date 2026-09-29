'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, CheckCircle2, RotateCcw, Clock, Plus } from 'lucide-react';
import { CycleSubject } from '@/types/database';
import { soundEffects } from '@/lib/audio';

interface StudyTimerProps {
  currentSubject: CycleSubject | null;
  allSubjects: CycleSubject[];
  onSelectSubject: (subject: CycleSubject) => void;
  onCompleteBlock: (durationSeconds: number, blocksCount: number, mode: 'countdown' | 'stopwatch') => void;
  soundEnabled: boolean;
}

type TimerMode = 'countdown' | 'stopwatch';

const DURATION_PRESETS = [
  { label: '15m (Padrão Ciclo)', minutes: 15 },
  { label: '25m', minutes: 25 },
  { label: '30m', minutes: 30 },
  { label: '45m', minutes: 45 },
  { label: '60m', minutes: 60 },
];

export function StudyTimer({
  currentSubject,
  allSubjects,
  onSelectSubject,
  onCompleteBlock,
  soundEnabled,
}: StudyTimerProps) {
  const [mode, setMode] = useState<TimerMode>('countdown');
  const [selectedMinutes, setSelectedMinutes] = useState<number>(15);
  const [timeLeft, setTimeLeft] = useState<number>(15 * 60);
  const [liquidSeconds, setLiquidSeconds] = useState<number>(0);
  const [isRunning, setIsRunning] = useState<boolean>(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Reseta o timer ao mudar preset de minutos ou matéria
  const resetTimer = useCallback((newMinutes = selectedMinutes) => {
    setIsRunning(false);
    if (timerRef.current) clearInterval(timerRef.current);
    setSelectedMinutes(newMinutes);
    setTimeLeft(newMinutes * 60);
    setLiquidSeconds(0);
  }, [selectedMinutes]);

  // Altera a duração selecionada
  const handleSelectPreset = (minutes: number) => {
    setSelectedMinutes(minutes);
    resetTimer(minutes);
  };

  // Alterna o modo (Countdown vs Stopwatch)
  const handleToggleMode = (newMode: TimerMode) => {
    setMode(newMode);
    setIsRunning(false);
    if (newMode === 'countdown') {
      setTimeLeft(selectedMinutes * 60);
    } else {
      setTimeLeft(0);
    }
    setLiquidSeconds(0);
  };

  // Concluir bloco
  const handleComplete = useCallback(() => {
    setIsRunning(false);
    if (timerRef.current) clearInterval(timerRef.current);

    if (soundEnabled) {
      soundEffects.playBlockComplete();
    }

    const duration = mode === 'countdown' ? (selectedMinutes * 60 - timeLeft) || (selectedMinutes * 60) : timeLeft;
    const blocksCount = Math.max(1, Math.round(duration / 900));

    onCompleteBlock(duration > 0 ? duration : selectedMinutes * 60, blocksCount, mode);
    resetTimer();
  }, [mode, onCompleteBlock, resetTimer, selectedMinutes, soundEnabled, timeLeft]);

  // Efeito do tick do cronômetro
  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setLiquidSeconds((prev) => prev + 1);

        if (mode === 'countdown') {
          setTimeLeft((prev) => {
            if (prev <= 1) {
              // Chegou a zero!
              handleComplete();
              return 0;
            }
            return prev - 1;
          });
        } else {
          setTimeLeft((prev) => prev + 1);
        }
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, mode, handleComplete]);

  // Adicionar minutos rápidos
  const addMinutes = (extraMinutes: number) => {
    setTimeLeft((prev) => prev + extraMinutes * 60);
  };

  // Formata MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // Atualiza duração padrão do bloco se a matéria selecionada mudar e o timer não estiver rodando
  useEffect(() => {
    if (!isRunning && currentSubject?.block_minutes) {
      setSelectedMinutes(currentSubject.block_minutes);
      setTimeLeft(currentSubject.block_minutes * 60);
    }
  }, [currentSubject?.id, currentSubject?.block_minutes, isRunning]);

  return (
    <div className="w-full rounded-2xl border border-border bg-background-card p-5 sm:p-6 shadow-xl transition-all">
      {/* Header do Card */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-4">
        <div className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-primary-light" />
          <h2 className="text-sm sm:text-base font-semibold tracking-wide text-slate-100 uppercase">
            Cronômetro de Estudo Líquido
          </h2>
        </div>

        {/* Alternador de Modo */}
        <div className="flex rounded-lg border border-border bg-background/80 p-0.5 text-xs font-medium">
          <button
            onClick={() => handleToggleMode('countdown')}
            className={`rounded-md px-3 py-1.5 transition ${
              mode === 'countdown'
                ? 'bg-primary text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Regressivo (Blocos)
          </button>
          <button
            onClick={() => handleToggleMode('stopwatch')}
            className={`rounded-md px-3 py-1.5 transition ${
              mode === 'stopwatch'
                ? 'bg-primary text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Livre (Stopwatch)
          </button>
        </div>
      </div>

      {/* Seletor de Matéria em Estudo */}
      <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-border/80 bg-background-elevated/40 p-3">
        <div className="flex items-center gap-2.5">
          <span
            className="h-3 w-3 rounded-full shrink-0"
            style={{ backgroundColor: currentSubject?.color || '#8B5CF6' }}
          />
          <div>
            <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">
              Matéria em Estudo
            </p>
            <p className="text-sm font-semibold text-slate-100">
              {currentSubject ? currentSubject.name : 'Nenhuma matéria selecionada'}
            </p>
          </div>
        </div>

        {/* Dropdown de Matérias */}
        {allSubjects.length === 0 ? (
          <span className="text-xs text-amber-400">Nenhuma matéria no ciclo</span>
        ) : (
          <select
            value={currentSubject?.id || ''}
            onChange={(e) => {
              const found = allSubjects.find((s) => s.id === e.target.value);
              if (found) onSelectSubject(found);
            }}
            className="rounded-lg border border-border bg-background-card px-3 py-1.5 text-xs font-medium text-slate-200 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          >
            {allSubjects.map((s) => (
              <option key={s.id} value={s.id} className="bg-background-card text-white">
                {s.name} ({s.studied_minutes}/{s.allocated_minutes}m)
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Duração do Bloco de Estudo */}
      {mode === 'countdown' && (
        <div className="mt-4">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span>Duração do Bloco de Estudo:</span>
            <span className="font-semibold text-primary-light">{selectedMinutes} min</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {DURATION_PRESETS.map((preset) => (
              <button
                key={preset.minutes}
                onClick={() => handleSelectPreset(preset.minutes)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                  selectedMinutes === preset.minutes
                    ? 'border-primary bg-primary/20 text-primary-light font-semibold shadow-[0_0_10px_rgba(139,92,246,0.2)]'
                    : 'border-border bg-background/50 text-slate-400 hover:border-border-hover hover:text-slate-200'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Display Central do Timer */}
      <div className="mt-5 rounded-2xl border border-border/80 bg-background/90 p-6 text-center shadow-inner">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-primary-light/80">
          {mode === 'countdown'
            ? `Timer Regressivo - Bloco de ${selectedMinutes} Min`
            : 'Cronômetro Livre'}
        </p>

        {/* Dígitos Grandes */}
        <div className="my-3 font-mono text-5xl sm:text-6xl font-bold tracking-tight text-white drop-shadow-[0_0_20px_rgba(255,255,255,0.15)]">
          {formatTime(timeLeft)}
        </div>

        {/* Sub-contador de Horas Líquidas */}
        <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400">
          <Clock className="h-3.5 w-3.5 text-slate-500" />
          <span>
            Horas líquidas acumuladas neste bloco:{' '}
            <strong className="font-mono text-slate-200">{formatTime(liquidSeconds)}</strong>
          </span>
        </div>
      </div>

      {/* Ações Primárias */}
      <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          onClick={() => setIsRunning(!isRunning)}
          className={`flex items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-bold text-white shadow-lg transition active:scale-[0.98] ${
            isRunning
              ? 'bg-amber-600 hover:bg-amber-500 shadow-amber-600/30'
              : 'bg-primary hover:bg-primary-hover shadow-primary/30'
          }`}
        >
          {isRunning ? (
            <>
              <Pause className="h-5 w-5 fill-current" />
              <span>Pausar Cronômetro</span>
            </>
          ) : (
            <>
              <Play className="h-5 w-5 fill-current" />
              <span>Iniciar Cronômetro</span>
            </>
          )}
        </button>

        <button
          onClick={handleComplete}
          className="flex items-center justify-center gap-2 rounded-xl bg-success py-3.5 text-sm font-bold text-white shadow-lg shadow-success/25 transition hover:bg-success-hover active:scale-[0.98]"
        >
          <CheckCircle2 className="h-5 w-5" />
          <span>Concluir Bloco</span>
        </button>
      </div>

      {/* Controles Auxiliares */}
      <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-3 text-xs">
        <div className="flex items-center gap-2">
          {mode === 'countdown' && (
            <>
              <button
                onClick={() => addMinutes(1)}
                className="flex items-center gap-1 rounded-md border border-border bg-background/60 px-2.5 py-1 text-slate-300 transition hover:border-border-hover hover:text-white"
              >
                <Plus className="h-3 w-3" />
                <span>1 min</span>
              </button>
              <button
                onClick={() => addMinutes(5)}
                className="flex items-center gap-1 rounded-md border border-border bg-background/60 px-2.5 py-1 text-slate-300 transition hover:border-border-hover hover:text-white"
              >
                <Plus className="h-3 w-3" />
                <span>5 min</span>
              </button>
            </>
          )}
        </div>

        <button
          onClick={() => resetTimer()}
          className="flex items-center gap-1.5 text-slate-400 transition hover:text-slate-200"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Zerar Bloco</span>
        </button>
      </div>
    </div>
  );
}
