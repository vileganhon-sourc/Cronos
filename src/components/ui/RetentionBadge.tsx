'use client';

import React from 'react';

interface RetentionBadgeProps {
  solved?: number;
  correct?: number;
  size?: 'xs' | 'sm' | 'md';
  showCounts?: boolean;
  compact?: boolean;
  className?: string;
  emptyLabel?: string;
}

export function RetentionBadge({
  solved = 0,
  correct = 0,
  size = 'sm',
  showCounts = true,
  compact = false,
  className = '',
  emptyLabel = 'Sem dados',
}: RetentionBadgeProps) {
  const hasData = solved > 0;
  const accuracy = hasData ? Math.round((correct / solved) * 100) : 0;

  // Classificação simétrica por círculo colorido:
  // 🟢 >= 80% (Verde Esmeralda - Excelente retenção)
  // 🟡 60-79% (Âmbar/Amarelo - Atenção necessária)
  // 🔴 < 60%  (Vermelho Carmim - Gargalo / Reforço urgente)
  // ⚪ Sem dados / 0 resolvidas
  let tier: 'high' | 'medium' | 'low' | 'none' = 'none';
  if (hasData) {
    if (accuracy >= 80) tier = 'high';
    else if (accuracy >= 60) tier = 'medium';
    else tier = 'low';
  }

  const styles = {
    high: {
      badge: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:border-emerald-500/50',
      dot: 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.7)]',
      tooltip: `🟢 ${accuracy}% de aproveitamento (${correct}/${solved}) — Excelente retenção (≥ 80%)`,
    },
    medium: {
      badge: 'border-amber-500/30 bg-amber-500/10 text-amber-300 hover:border-amber-500/50',
      dot: 'bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.7)]',
      tooltip: `🟡 ${accuracy}% de aproveitamento (${correct}/${solved}) — Atenção recomendada (60% a 79%)`,
    },
    low: {
      badge: 'border-rose-500/30 bg-rose-500/10 text-rose-300 hover:border-rose-500/50',
      dot: 'bg-rose-400 shadow-[0_0_6px_rgba(251,113,133,0.7)]',
      tooltip: `🔴 ${accuracy}% de aproveitamento (${correct}/${solved}) — Gargalo identificado (< 60%)`,
    },
    none: {
      badge: 'border-border/60 bg-background-elevated/40 text-slate-400',
      dot: 'bg-slate-500',
      tooltip: 'Nenhuma questão resolvida até o momento',
    },
  }[tier];

  const sizeClasses = {
    xs: 'px-1.5 py-0.5 text-[10px] gap-1',
    sm: 'px-2 py-0.5 text-xs gap-1.5',
    md: 'px-2.5 py-1 text-xs sm:text-sm gap-2',
  }[size];

  const dotSizeClasses = {
    xs: 'h-1.5 w-1.5',
    sm: 'h-2 w-2',
    md: 'h-2.5 w-2.5',
  }[size];

  if (!hasData) {
    return (
      <span
        title={styles.tooltip}
        className={`inline-flex items-center rounded-lg border font-mono font-medium transition ${sizeClasses} ${styles.badge} ${className}`}
      >
        <span className={`rounded-full shrink-0 ${dotSizeClasses} ${styles.dot}`} />
        <span>{emptyLabel}</span>
      </span>
    );
  }

  return (
    <span
      title={styles.tooltip}
      className={`inline-flex items-center rounded-lg border font-mono font-bold transition ${sizeClasses} ${styles.badge} ${className}`}
    >
      <span className={`rounded-full shrink-0 ${dotSizeClasses} ${styles.dot}`} />
      <span>{accuracy}%</span>
      {showCounts && !compact && (
        <span className="font-normal opacity-80 text-[10px] sm:text-xs">
          ({correct}/{solved})
        </span>
      )}
    </span>
  );
}
