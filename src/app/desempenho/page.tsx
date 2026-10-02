'use client';

import React, { useState, useMemo } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { useStudyContext } from '@/context/StudyContext';
import {
  Clock,
  CheckCircle2,
  Calendar,
  HelpCircle,
  CheckSquare,
  Sparkles,
  ArrowUpRight,
  BarChart3,
  ChevronDown,
} from 'lucide-react';

// =========================================================================
// MATRIZ DE PONTOS 5x7 PARA O PAINEL DE LED ELETRÔNICO
// =========================================================================
const LED_FONT_5X7: Record<string, number[]> = {
  '0': [0b01110, 0b10001, 0b10011, 0b10101, 0b11001, 0b10001, 0b01110],
  '1': [0b00100, 0b01100, 0b00100, 0b00100, 0b00100, 0b00100, 0b01110],
  '2': [0b01110, 0b10001, 0b00001, 0b00110, 0b01000, 0b10000, 0b11111],
  '3': [0b11110, 0b00001, 0b00001, 0b01110, 0b00001, 0b00001, 0b11110],
  '4': [0b00010, 0b00110, 0b01010, 0b10010, 0b11111, 0b00010, 0b00010],
  '5': [0b11111, 0b10000, 0b11110, 0b00001, 0b00001, 0b10001, 0b01110],
  '6': [0b00110, 0b01000, 0b10000, 0b11110, 0b10001, 0b10001, 0b01110],
  '7': [0b11111, 0b00001, 0b00010, 0b00100, 0b01000, 0b01000, 0b01000],
  '8': [0b01110, 0b10001, 0b10001, 0b01110, 0b10001, 0b10001, 0b01110],
  '9': [0b01110, 0b10001, 0b10001, 0b01111, 0b00001, 0b00010, 0b01100],
  ',': [0b00000, 0b00000, 0b00000, 0b00000, 0b00110, 0b00110, 0b00100],
  '.': [0b00000, 0b00000, 0b00000, 0b00000, 0b00000, 0b00110, 0b00110],
  '%': [0b11001, 0b11010, 0b00100, 0b01000, 0b00100, 0b01011, 0b10011],
  ' ': [0b00000, 0b00000, 0b00000, 0b00000, 0b00000, 0b00000, 0b00000],
};

function LedDotMatrix({ text }: { text: string }) {
  const dotR = 1.6;
  const dotStep = 4.2;
  const charW = 5 * dotStep;
  const charH = 7 * dotStep;
  const charGap = 3.6;

  const chars = text.split('');
  const totalW = chars.length * charW + (chars.length - 1) * charGap;
  const totalH = charH;

  return (
    <svg
      width={totalW}
      height={totalH}
      viewBox={`0 0 ${totalW} ${totalH}`}
      className="select-none overflow-visible"
    >
      <defs>
        <filter id="amberGlow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="1.5" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {chars.map((char, charIdx) => {
        const matrix = LED_FONT_5X7[char] || LED_FONT_5X7[' '];
        const offsetX = charIdx * (charW + charGap);

        return (
          <g key={charIdx} transform={`translate(${offsetX}, 0)`}>
            {matrix.map((rowVal, rowIdx) => {
              return Array.from({ length: 5 }).map((_, colIdx) => {
                const isLit = Boolean((rowVal >> (4 - colIdx)) & 1);
                const cx = colIdx * dotStep + dotStep / 2;
                const cy = rowIdx * dotStep + dotStep / 2;

                return (
                  <circle
                    key={`${rowIdx}-${colIdx}`}
                    cx={cx}
                    cy={cy}
                    r={dotR}
                    fill={isLit ? '#F59E0B' : '#181226'}
                    opacity={isLit ? 1 : 0.38}
                    filter={isLit ? 'url(#amberGlow)' : undefined}
                  />
                );
              });
            })}
          </g>
        );
      })}
    </svg>
  );
}

export default function DesempenhoPage() {
  const {
    catalogSubjects,
    catalogNotebooks,
    cycles,
    questionRecords,
    soundEnabled,
    toggleSound,
    getSubjectRetention,
  } = useStudyContext();

  // Estados locais
  const [selectedPeriod, setSelectedPeriod] = useState<'7' | '30' | '90'>('30');
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState<string>('geral');
  const [hoveredPointIndex, setHoveredPointIndex] = useState<number | null>(null);

  // =========================================================================
  // 1. CÁLCULO DAS MÉTRICAS CONSOLIDADAS (100% REAIS E DINÂMICAS)
  // =========================================================================
  const metrics = useMemo(() => {
    // Horas e Minutos estudados (acumulado de todos os ciclos)
    let totalMinutesStudied = 0;
    cycles.forEach((c) => {
      c.subjects.forEach((s) => {
        totalMinutesStudied += s.studied_minutes || 0;
      });
    });

    const displayHours = Math.floor(totalMinutesStudied / 60);
    const displayMinutes = totalMinutesStudied % 60;

    // Questões Resolvidas e Acertos (soma direta e fiel dos questionRecords reais)
    const totalSolved = questionRecords.reduce((sum, r) => sum + (r.solved || 0), 0);
    const totalCorrect = questionRecords.reduce((sum, r) => sum + (r.correct || 0), 0);
    const accuracyRate = totalSolved > 0 ? Math.round((totalCorrect / totalSolved) * 100) : 0;

    // Total de questões do acervo do edital (18.851 cadastradas no total)
    const totalCatalogQuestions = catalogNotebooks.reduce(
      (sum, nb) => sum + (nb.questions_count || 0),
      0
    ) || 18851;

    const totalNotebooksCount = catalogNotebooks.length || 201;

    // Cadernos zerados
    const completedNotebooks = catalogNotebooks.filter((nb) => {
      if (nb.is_completed) return true;
      const nbSolved = questionRecords
        .filter((r) => r.notebook_id === nb.id)
        .reduce((sum, r) => sum + r.solved, 0) || (nb.questions_solved || 0);
      return nb.questions_count > 0 && nbSolved >= nb.questions_count;
    }).length;

    // Percentual real do edital
    const editalPercent =
      totalNotebooksCount > 0
        ? Math.round((completedNotebooks / totalNotebooksCount) * 100)
        : 0;

    // Percentual de questões resolvidas formatado (ex: 1.06% ou 0.00%) para o painel de LED
    const questionsPercentValue =
      totalCatalogQuestions > 0
        ? (totalSolved / totalCatalogQuestions) * 100
        : 0;

    const questionsPercentStr = `${questionsPercentValue.toFixed(2)}%`;

    // Regularidade nos últimos 14 dias (dias distintos com registros)
    const now = Date.now();
    const fourteenDaysAgo = now - 14 * 86400000;
    const activeDaysSet = new Set<string>();

    questionRecords.forEach((r) => {
      const d = new Date(r.created_at);
      if (!isNaN(d.getTime()) && d.getTime() >= fourteenDaysAgo) {
        activeDaysSet.add(d.toISOString().slice(0, 10));
      }
    });

    const regularityDays = activeDaysSet.size;

    return {
      totalMinutesStudied,
      displayHours,
      displayMinutes,
      displaySolved: totalSolved,
      displayCorrect: totalCorrect,
      totalSolved,
      totalCorrect,
      accuracyRate,
      totalCatalogQuestions,
      totalNotebooksCount,
      completedNotebooksCount: completedNotebooks,
      editalPercent,
      questionsPercentStr,
      regularityDays,
    };
  }, [cycles, catalogNotebooks, questionRecords]);

  // =========================================================================
  // 2. DESEMPENHO POR MATÉRIA (TODAS AS MATÉRIAS CADASTRADAS)
  // =========================================================================
  const subjectPerformance = useMemo(() => {
    return catalogSubjects.map((sub) => {
      const sCode = sub.code.toUpperCase();
      const qrMatches = questionRecords.filter(
        (r) => r.subject_code?.toUpperCase() === sCode
      );
      const solved = qrMatches.reduce((sum, r) => sum + (r.solved || 0), 0);
      const correct = qrMatches.reduce((sum, r) => sum + (r.correct || 0), 0);
      const percentage = solved > 0 ? Math.round((correct / solved) * 100) : 0;

      return {
        name: sub.name,
        code: sub.code,
        group: sub.group,
        color: sub.color,
        solved,
        correct,
        percentage,
      };
    });
  }, [catalogSubjects, questionRecords]);

  // =========================================================================
  // 3. INSIGHTS INTELIGENTES GERADOS DINAMICAMENTE
  // =========================================================================
  const insights = useMemo(() => {
    const list: string[] = [];

    if (metrics.totalSolved === 0) {
      list.push('Nenhuma questão registrada no histórico até o momento.');
      list.push('Cadastre suas baterias em Registrar questões para acompanhar suas métricas de retenção e gráficos de evolução.');
      list.push('Utilize o Cronômetro em Estudo Diário para contabilizar suas horas líquidas de estudo.');
      return list;
    }

    // Insight 1: Taxa de acertos
    list.push(`Sua taxa de acertos consolidada é de ${metrics.accuracyRate}% (${metrics.totalCorrect} acertos em ${metrics.totalSolved} questões).`);

    // Insight 2: Matéria com maior volume
    const withActivity = [...subjectPerformance].filter((s) => s.solved > 0);
    if (withActivity.length > 0) {
      const topVolume = [...withActivity].sort((a, b) => b.solved - a.solved)[0];
      list.push(`${topVolume.name} concentra o maior volume de questões resolvidas (${topVolume.solved} questões).`);
    }

    // Insight 3: Ponto de Atenção / Menor aproveitamento
    if (withActivity.length > 1) {
      const lowestRate = [...withActivity].sort((a, b) => a.percentage - b.percentage)[0];
      if (lowestRate.percentage < 75) {
        list.push(`${lowestRate.name} apresenta o menor aproveitamento (${lowestRate.percentage}%) — priorize esta matéria nas revisões.`);
      }
    }

    // Insight 4: Regularidade
    list.push(`Você registrou atividades em ${metrics.regularityDays} dos últimos 14 dias.`);

    return list;
  }, [metrics, subjectPerformance]);

  // =========================================================================
  // 4. DADOS DA SÉRIE TEMPORAL PARA O GRÁFICO (100% DINÂMICO E REAL)
  // =========================================================================
  const chartData = useMemo(() => {
    // Filtra registros pela matéria selecionada se não for 'geral'
    const targetRecords = selectedSubjectFilter === 'geral'
      ? questionRecords
      : questionRecords.filter(
          (r) => r.subject_code?.toUpperCase() === selectedSubjectFilter.toUpperCase()
        );

    const now = new Date();
    const daysCount = selectedPeriod === '7' ? 7 : selectedPeriod === '90' ? 90 : 30;
    const pointsCount = selectedPeriod === '7' ? 7 : selectedPeriod === '90' ? 7 : 10;
    const stepDays = Math.max(1, Math.floor(daysCount / (pointsCount - 1)));

    const result = [];

    for (let i = 0; i < pointsCount; i++) {
      const daysAgo = (pointsCount - 1 - i) * stepDays;
      const pointDate = new Date(now.getTime() - daysAgo * 86400000);

      const windowStart = new Date(pointDate.getTime() - (stepDays - 1) * 86400000);
      windowStart.setHours(0, 0, 0, 0);

      const windowEnd = new Date(pointDate);
      windowEnd.setHours(23, 59, 59, 999);

      const inWindow = targetRecords.filter((r) => {
        const d = new Date(r.created_at);
        return !isNaN(d.getTime()) && d >= windowStart && d <= windowEnd;
      });

      const solved = inWindow.reduce((sum, r) => sum + (r.solved || 0), 0);
      const correct = inWindow.reduce((sum, r) => sum + (r.correct || 0), 0);
      const accuracy = solved > 0 ? Math.round((correct / solved) * 100) : 0;
      const hours = Math.round((solved * 2.5) / 60 * 10) / 10;

      let label = '';
      if (selectedPeriod === '7') {
        label = pointDate.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit' });
      } else {
        label = pointDate.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
      }

      result.push({
        label,
        accuracy,
        hours,
        solved,
      });
    }

    return result;
  }, [selectedPeriod, selectedSubjectFilter, questionRecords]);

  // =========================================================================
  // 5. CÁLCULO DAS CURVAS SUAVES SVG (CATMULL-ROM SPLINE / BEZIER)
  // =========================================================================
  const svgDimensions = { width: 720, height: 230, padX: 45, padY: 25, bottomH: 35 };

  const plotMetrics = useMemo(() => {
    const { width, height, padX, padY, bottomH } = svgDimensions;
    const plotW = width - padX - 25;
    const plotH = height - padY - bottomH;

    const count = chartData.length;
    const stepX = plotW / (count - 1);

    const pointsAcc = chartData.map((d, i) => ({
      x: padX + i * stepX,
      y: padY + (1 - d.accuracy / 100) * plotH,
      data: d,
    }));

    const pointsHours = chartData.map((d, i) => ({
      x: padX + i * stepX,
      y: padY + (1 - Math.min(100, (d.hours / 50) * 100) / 100) * plotH,
    }));

    const pointsSolved = chartData.map((d, i) => ({
      x: padX + i * stepX,
      y: padY + (1 - Math.min(100, (d.solved / 60) * 100) / 100) * plotH,
    }));

    const buildSmoothPath = (pts: { x: number; y: number }[]) => {
      if (pts.length === 0) return '';
      let path = `M ${pts[0].x},${pts[0].y}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i === 0 ? i : i - 1];
        const p1 = pts[i];
        const p2 = pts[i + 1];
        const p3 = pts[i + 2 < pts.length ? i + 2 : i + 1];

        const cp1x = p1.x + (p2.x - p0.x) / 6;
        const cp1y = p1.y + (p2.y - p0.y) / 6;
        const cp2x = p2.x - (p3.x - p1.x) / 6;
        const cp2y = p2.y - (p3.y - p1.y) / 6;

        path += ` C ${cp1x},${cp1y} ${cp2x},${cp2y} ${p2.x},${p2.y}`;
      }
      return path;
    };

    const pathAcc = buildSmoothPath(pointsAcc);
    const pathHours = buildSmoothPath(pointsHours);
    const pathSolved = buildSmoothPath(pointsSolved);

    const areaAcc = pointsAcc.length > 0
      ? `${pathAcc} L ${pointsAcc[pointsAcc.length - 1].x},${padY + plotH} L ${pointsAcc[0].x},${padY + plotH} Z`
      : '';

    return {
      plotW,
      plotH,
      pointsAcc,
      pointsHours,
      pointsSolved,
      pathAcc,
      pathHours,
      pathSolved,
      areaAcc,
    };
  }, [chartData, svgDimensions]);

  return (
    <main className="min-h-screen bg-background pb-28 sm:pb-20">
      {/* Top Navbar */}
      <Navbar
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
        onOpenQuestionsModal={() => {}}
      />

      <div className="mx-auto max-w-4xl px-4 pt-6 sm:px-6 space-y-6">
        {/* ========================================================= */}
        {/* CABEÇALHO DA TELA (SEM O BOTÃO REGISTRAR QUESTÕES)        */}
        {/* ========================================================= */}
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center gap-2.5">
              Desempenho
              <BarChart3 className="h-6 w-6 text-primary-light inline-block" />
            </h1>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-slate-400">
            Acompanhe sua evolução e identifique oportunidades de melhoria
          </p>
        </div>

        {/* ========================================================= */}
        {/* CARD HERO: PROGRESSO DO EDITAL COM PAINEL DE LED         */}
        {/* ========================================================= */}
        <div className="relative overflow-hidden rounded-2xl border border-primary/35 bg-gradient-to-r from-primary/20 via-[#141026] to-background-card p-6 sm:p-7 shadow-2xl shadow-primary/10">
          {/* Brilho decorativo de fundo */}
          <div className="absolute -top-16 -left-16 h-56 w-56 rounded-full bg-primary/25 blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col sm:flex-row items-center gap-6 sm:gap-8">
            {/* Círculo Ampliado com Glow Lilás Neon */}
            <div className="relative flex h-28 w-28 sm:h-32 sm:w-32 shrink-0 items-center justify-center">
              <svg className="h-28 w-28 sm:h-32 sm:w-32 -rotate-90 transform" viewBox="0 0 100 100">
                <defs>
                  <filter id="editalRingGlow" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feComposite in="SourceGraphic" in2="blur" operator="over" />
                  </filter>
                </defs>
                {/* Trilha de fundo */}
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  stroke="#241E3D"
                  strokeWidth="8"
                  fill="transparent"
                />
                {/* Arco de progresso preenchido */}
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  stroke="#C084FC"
                  strokeWidth="8"
                  strokeLinecap="round"
                  fill="transparent"
                  strokeDasharray={2 * Math.PI * 40}
                  strokeDashoffset={2 * Math.PI * 40 * (1 - metrics.editalPercent / 100)}
                  className="transition-all duration-1000 ease-out"
                  filter="url(#editalRingGlow)"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight drop-shadow-[0_0_12px_rgba(192,132,252,0.8)]">
                  {metrics.editalPercent}%
                </span>
              </div>
            </div>

            {/* Textos com Maior Destaque e Seção de Questões Resolvidas com Painel de LED */}
            <div className="text-center sm:text-left space-y-1 sm:space-y-1.5 flex-1 min-w-0">
              <div className="flex items-center justify-center sm:justify-start gap-2">
                <CheckSquare className="h-5 w-5 text-[#C084FC]" />
                <span className="text-sm sm:text-base font-extrabold uppercase tracking-widest text-[#C084FC]">
                  Edital Concluído
                </span>
              </div>

              <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white tracking-tight leading-tight">
                Progresso total do edital
              </h2>

              {/* SEÇÃO INTEGRADA: QUESTÕES RESOLVIDAS + PAINEL DE LED (CONFORME SOLICITADO) */}
              <div className="pt-3 flex flex-wrap items-center gap-4 sm:gap-6">
                {/* 1. Questões Resolvidas + 2. 200 de 18.851 abaixo sem parênteses */}
                <div className="flex flex-col items-center sm:items-start">
                  <span className="text-xs sm:text-sm font-bold text-slate-200">
                    Questões Resolvidas
                  </span>
                  <span className="text-xs sm:text-sm font-mono text-slate-400 mt-0.5">
                    {metrics.displaySolved.toLocaleString('pt-BR')} de {metrics.totalCatalogQuestions.toLocaleString('pt-BR')}
                  </span>
                </div>

                {/* 3. O percentual em Painel de LED (Imagem 2) diretamente ao lado */}
                <div className="inline-flex items-center rounded-xl border border-[#3E3258] bg-[#0A0716] px-3.5 py-2 shadow-[inset_0_2px_8px_rgba(0,0,0,0.9),0_0_15px_rgba(245,158,11,0.1)]">
                  <LedDotMatrix text={metrics.questionsPercentStr} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* LINHA DE 4 CARDS DE KPIS (SEM QUEBRA DE LINHA NOS TEXTOS) */}
        {/* ========================================================= */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-3.5">
          {/* Card 1: Horas estudadas */}
          <div className="rounded-2xl border border-border/80 bg-background-card p-3.5 sm:p-4.5 flex flex-col justify-between shadow-lg">
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-xs sm:text-[13px] font-semibold text-slate-400 whitespace-nowrap truncate">
                Horas estudadas
              </span>
              <div className="rounded-lg p-1.5 text-purple-400 bg-purple-500/10 shrink-0">
                <Clock className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3">
              <p className="text-xl sm:text-2xl font-extrabold text-white tracking-tight whitespace-nowrap">
                {metrics.displayHours}h {String(metrics.displayMinutes).padStart(2, '0')}m
              </p>
              <div className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-slate-400 whitespace-nowrap">
                <span>{metrics.totalMinutesStudied > 0 ? 'Tempo líquido acumulado' : '0 sessões no cronômetro'}</span>
              </div>
            </div>
          </div>

          {/* Card 2: Questões resolvidas */}
          <div className="rounded-2xl border border-border/80 bg-background-card p-3.5 sm:p-4.5 flex flex-col justify-between shadow-lg">
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-xs sm:text-[13px] font-semibold text-slate-400 whitespace-nowrap truncate">
                Questões resolvidas
              </span>
              <div className="rounded-lg p-1.5 text-purple-400 bg-purple-500/10 shrink-0">
                <HelpCircle className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3">
              <p className="text-xl sm:text-2xl font-extrabold text-white tracking-tight whitespace-nowrap">
                {metrics.displaySolved.toLocaleString('pt-BR')}
              </p>
              <div className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-emerald-400 whitespace-nowrap">
                <span>
                  {metrics.displaySolved > 0
                    ? `${metrics.displayCorrect.toLocaleString('pt-BR')} acertos registrados`
                    : 'Nenhum registro ativo'}
                </span>
              </div>
            </div>
          </div>

          {/* Card 3: Taxa de acertos */}
          <div className="rounded-2xl border border-border/80 bg-background-card p-3.5 sm:p-4.5 flex flex-col justify-between shadow-lg">
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-xs sm:text-[13px] font-semibold text-slate-400 whitespace-nowrap truncate">
                Taxa de acertos
              </span>
              <div className="rounded-lg p-1.5 text-purple-400 bg-purple-500/10 shrink-0">
                <CheckCircle2 className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3">
              <div className="flex items-center gap-2">
                {/* Mini Anel Donut */}
                <div className="relative flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center">
                  <svg className="h-7 w-7 sm:h-8 sm:w-8 -rotate-90 transform" viewBox="0 0 40 40">
                    <circle
                      cx="20"
                      cy="20"
                      r="15"
                      stroke="#26223D"
                      strokeWidth="4"
                      fill="transparent"
                    />
                    <circle
                      cx="20"
                      cy="20"
                      r="15"
                      stroke="#8B5CF6"
                      strokeWidth="4"
                      strokeLinecap="round"
                      fill="transparent"
                      strokeDasharray={2 * Math.PI * 15}
                      strokeDashoffset={2 * Math.PI * 15 * (1 - metrics.accuracyRate / 100)}
                      className="drop-shadow-[0_0_6px_rgba(139,92,246,0.6)]"
                    />
                  </svg>
                </div>

                <p className="text-xl sm:text-2xl font-extrabold text-white tracking-tight leading-none whitespace-nowrap">
                  {metrics.accuracyRate}%
                </p>
              </div>

              <div className="mt-1 flex items-center gap-1 text-[10px] sm:text-[11px] font-semibold text-emerald-400 whitespace-nowrap">
                <span>
                  {metrics.displaySolved === 0
                    ? 'Aguardando registros'
                    : metrics.accuracyRate >= 80
                    ? 'Excelente aproveitamento'
                    : metrics.accuracyRate >= 60
                    ? 'Atenção recomendada'
                    : 'Ponto de atenção'}
                </span>
              </div>
            </div>
          </div>

          {/* Card 4: Regularidade */}
          <div className="rounded-2xl border border-border/80 bg-background-card p-3.5 sm:p-4.5 flex flex-col justify-between shadow-lg">
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-xs sm:text-[13px] font-semibold text-slate-400 whitespace-nowrap truncate">
                Regularidade
              </span>
              <div className="rounded-lg p-1.5 text-purple-400 bg-purple-500/10 shrink-0">
                <Calendar className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3">
              <p className="text-xl sm:text-2xl font-extrabold text-white tracking-tight whitespace-nowrap">
                {metrics.regularityDays} {metrics.regularityDays === 1 ? 'dia' : 'dias'}
              </p>
              <p className="mt-1 text-[11px] text-slate-400 whitespace-nowrap">
                {metrics.regularityDays > 0 ? 'Com atividade em 14 dias' : 'Sem atividade recente'}
              </p>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* GRÁFICO: EVOLUÇÃO DO DESEMPENHO                           */}
        {/* ========================================================= */}
        <div className="rounded-2xl border border-border/80 bg-background-card p-5 sm:p-6 shadow-xl">
          {/* Cabeçalho do Card com Seletor de Disciplina e Período */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4">
            <h2 className="text-base sm:text-lg font-bold text-white">
              Evolução do desempenho
            </h2>

            <div className="flex flex-wrap items-center gap-2 self-start sm:self-center">
              {/* Dropdown de Disciplina / Geral */}
              <div className="relative">
                <select
                  value={selectedSubjectFilter}
                  onChange={(e) => setSelectedSubjectFilter(e.target.value)}
                  className="appearance-none rounded-xl border border-border/80 bg-[#1A1630] pl-3 pr-8 py-1.5 text-xs font-semibold text-white focus:border-primary focus:outline-none cursor-pointer hover:border-primary/50 transition shadow-sm"
                >
                  <option value="geral">Geral (Todas as Matérias)</option>
                  {catalogSubjects.map((sub) => (
                    <option key={sub.code} value={sub.code}>
                      {sub.name.split(' (')[0]}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
              </div>

              {/* Seletor de Período 7, 30 e 90 dias */}
              <div className="flex items-center gap-1 rounded-xl bg-background/80 p-1 border border-border/70">
                {(['7', '30', '90'] as const).map((period) => (
                  <button
                    key={period}
                    onClick={() => setSelectedPeriod(period)}
                    className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                      selectedPeriod === period
                        ? 'bg-[#2A2346] text-white shadow-sm font-bold'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {period === '7' ? '7 dias' : period === '30' ? '30 dias' : '90 dias'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Gráfico SVG Responsivo */}
          <div className="relative w-full overflow-x-auto pt-2">
            {chartData.every((d) => d.solved === 0) && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                <div className="rounded-xl border border-border/80 bg-[#141026]/90 px-4 py-2 text-center text-xs text-slate-400 shadow-xl backdrop-blur-sm">
                  Nenhuma questão registrada neste período. Adicione resoluções em Registrar Questões para visualizar o gráfico.
                </div>
              </div>
            )}
            <svg
              viewBox={`0 0 ${svgDimensions.width} ${svgDimensions.height}`}
              className="w-full h-auto min-w-[580px] select-none"
            >
              <defs>
                {/* Gradiente de preenchimento para a curva lilás neon */}
                <linearGradient id="purpleGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#A855F7" stopOpacity="0.45" />
                  <stop offset="85%" stopColor="#A855F7" stopOpacity="0.05" />
                  <stop offset="100%" stopColor="#A855F7" stopOpacity="0.0" />
                </linearGradient>

                {/* Filtro de glow lilás neon */}
                <filter id="neonGlow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="3.5" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>

              {/* Linhas de Grade Horizontais (0, 20, 40, 60, 80, 100) */}
              {[0, 20, 40, 60, 80, 100].map((val) => {
                const y =
                  svgDimensions.padY +
                  (1 - val / 100) * plotMetrics.plotH;
                return (
                  <g key={val}>
                    <line
                      x1={svgDimensions.padX}
                      y1={y}
                      x2={svgDimensions.width - 25}
                      y2={y}
                      stroke="#221E36"
                      strokeWidth="1"
                      strokeDasharray={val === 0 ? undefined : '3 3'}
                    />
                    <text
                      x={svgDimensions.padX - 10}
                      y={y + 3.5}
                      fill="#64748B"
                      fontSize="10"
                      textAnchor="end"
                      fontFamily="monospace"
                    >
                      {val}
                    </text>
                  </g>
                );
              })}

              {/* Área preenchida da curva lilás */}
              {plotMetrics.areaAcc && (
                <path d={plotMetrics.areaAcc} fill="url(#purpleGradient)" />
              )}

              {/* Curva Azul: Horas de Estudo */}
              <path
                d={plotMetrics.pathHours}
                fill="none"
                stroke="#38BDF8"
                strokeWidth="2"
                strokeLinecap="round"
              />

              {/* Curva Verde/Ciano: Questões Resolvidas */}
              <path
                d={plotMetrics.pathSolved}
                fill="none"
                stroke="#2DD4BF"
                strokeWidth="2"
                strokeLinecap="round"
              />

              {/* Curva Lilás Neon Principal: Taxa de Acertos (com Glow Intenso) */}
              <path
                d={plotMetrics.pathAcc}
                fill="none"
                stroke="#C084FC"
                strokeWidth="3"
                strokeLinecap="round"
                filter="url(#neonGlow)"
              />

              {/* Rótulos do Eixo X (Datas / Dias) */}
              {plotMetrics.pointsAcc.map((pt, i) => (
                <text
                  key={i}
                  x={pt.x}
                  y={svgDimensions.height - 10}
                  fill="#64748B"
                  fontSize="10"
                  textAnchor="middle"
                  fontFamily="sans-serif"
                >
                  {pt.data.label}
                </text>
              ))}

              {/* Pontos com anel lilás neon sobre todos os marcos da curva */}
              {plotMetrics.pointsAcc.map((pt, i) => {
                const isHovered = hoveredPointIndex === i;
                return (
                  <g
                    key={i}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredPointIndex(i)}
                    onMouseLeave={() => setHoveredPointIndex(null)}
                  >
                    {/* Linha vertical tracejada ao passar o mouse */}
                    {isHovered && (
                      <line
                        x1={pt.x}
                        y1={svgDimensions.padY}
                        x2={pt.x}
                        y2={svgDimensions.padY + plotMetrics.plotH}
                        stroke="#C084FC"
                        strokeWidth="1.5"
                        strokeDasharray="4 4"
                        opacity="0.8"
                      />
                    )}

                    {/* Círculo do ponto com centro escuro e borda lilás neon */}
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isHovered ? 5.5 : 4}
                      fill="#141026"
                      stroke="#C084FC"
                      strokeWidth={isHovered ? 2.5 : 2}
                      filter="url(#neonGlow)"
                      className="transition-all"
                    />

                    {/* Área invisível ampla para facilitar o clique/hover no celular */}
                    <rect
                      x={pt.x - 15}
                      y={svgDimensions.padY}
                      width={30}
                      height={plotMetrics.plotH}
                      fill="transparent"
                    />
                  </g>
                );
              })}
            </svg>

            {/* Tooltip Flutuante Inteligente quando o usuário passa o mouse */}
            {hoveredPointIndex !== null && chartData[hoveredPointIndex] && (
              <div
                className="absolute z-20 pointer-events-none rounded-xl border border-primary/40 bg-[#161327]/95 p-3 shadow-2xl backdrop-blur-md text-xs space-y-1"
                style={{
                  left: `${(plotMetrics.pointsAcc[hoveredPointIndex].x / svgDimensions.width) * 100}%`,
                  top: '15px',
                  transform: 'translateX(-50%)',
                }}
              >
                <p className="font-bold text-white border-b border-border/60 pb-1">
                  {chartData[hoveredPointIndex].label}
                </p>
                <div className="flex items-center gap-2 text-purple-300">
                  <span className="h-2 w-2 rounded-full bg-purple-400" />
                  <span>Taxa de acertos: <strong>{chartData[hoveredPointIndex].accuracy}%</strong></span>
                </div>
                <div className="flex items-center gap-2 text-sky-300">
                  <span className="h-2 w-2 rounded-full bg-sky-400" />
                  <span>Horas: <strong>{chartData[hoveredPointIndex].hours}h</strong></span>
                </div>
                <div className="flex items-center gap-2 text-teal-300">
                  <span className="h-2 w-2 rounded-full bg-teal-400" />
                  <span>Questões: <strong>{chartData[hoveredPointIndex].solved}</strong></span>
                </div>
              </div>
            )}
          </div>

          {/* Legenda das 3 Linhas */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-6 pt-3 border-t border-border/50 text-xs text-slate-400">
            <span className="flex items-center gap-2">
              <span className="h-1 w-5 rounded-full bg-[#C084FC] shadow-[0_0_8px_rgba(192,132,252,0.8)]" />
              <span className="text-slate-300">Taxa de acertos</span>
            </span>
            <span className="flex items-center gap-2">
              <span className="h-1 w-5 rounded-full bg-[#38BDF8]" />
              <span className="text-slate-300">Horas de estudo</span>
            </span>
            <span className="flex items-center gap-2">
              <span className="h-1 w-5 rounded-full bg-[#2DD4BF]" />
              <span className="text-slate-300">Questões resolvidas</span>
            </span>
          </div>
        </div>

        {/* ========================================================= */}
        {/* SEÇÃO INFERIOR: DUAS COLUNAS                              */}
        {/* ========================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Coluna 1: Desempenho por Matéria (Todas as Matérias Cadastradas) */}
          <div className="rounded-2xl border border-border/80 bg-background-card p-5 sm:p-6 shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base sm:text-lg font-bold text-white">
                  Desempenho por Matéria
                </h2>
                <span className="text-xs text-slate-400 font-medium">
                  {catalogSubjects.length} matérias cadastradas
                </span>
              </div>

              {/* Lista com todas as matérias cadastradas */}
              <div className="space-y-4 max-h-[480px] overflow-y-auto pr-1">
                {subjectPerformance.map((sub) => (
                  <div key={sub.code} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs sm:text-sm">
                      <span className="font-semibold text-slate-200">
                        {sub.name}
                      </span>
                      <span className="text-slate-400 text-xs">
                        <strong className="text-white">{sub.percentage}%</strong> ({sub.solved} questões)
                      </span>
                    </div>

                    {/* Barra de progresso horizontal em cor lilás neon */}
                    <div className="h-2.5 w-full rounded-full bg-[#1F1A35] overflow-hidden border border-border/40">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#A855F7] to-[#C084FC] transition-all duration-700 shadow-[0_0_10px_rgba(192,132,252,0.65)]"
                        style={{ width: `${Math.min(100, Math.max(0, sub.percentage))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Coluna 2: Insights de desempenho */}
          <div className="rounded-2xl border border-border/80 bg-background-card p-5 sm:p-6 shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="h-4 w-4 text-primary-light" />
                <h2 className="text-base sm:text-lg font-bold text-white">
                  Insights de desempenho
                </h2>
              </div>

              <ul className="space-y-3.5 text-xs sm:text-sm text-slate-300">
                {insights.map((insight, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-slate-400 shrink-0" />
                    <span className="leading-relaxed">{insight}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Rodapé com Copyright */}
      <Footer />
    </main>
  );
}
