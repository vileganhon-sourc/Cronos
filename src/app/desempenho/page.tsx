'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { useStudyContext } from '@/context/StudyContext';
import {
  Clock,
  CheckCircle2,
  Calendar,
  Layers,
  BookOpen,
  Sparkles,
  BarChart3,
  ChevronDown,
  TrendingUp,
  ArrowRight,
  X,
} from 'lucide-react';
import { PHASE_CONFIG } from '@/components/chat/SubjectMentorChat';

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
    learningRecords,
    studySessions,
    soundEnabled,
    toggleSound,
    getSubjectPhase,
  } = useStudyContext();

  // Estados locais
  const [selectedPeriod, setSelectedPeriod] = useState<'7' | '30' | '90'>('30');
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState<string>('geral');
  const [hoveredPointIndex, setHoveredPointIndex] = useState<number | null>(null);

  // =========================================================================
  // 1. CÁLCULO DAS MÉTRICAS CONSOLIDADAS (100% REAIS E DINÂMICAS)
  // =========================================================================
  const metrics = useMemo(() => {
    // Horas e Minutos estudados (acumulado do cronômetro ou ciclos)
    let totalMinutesStudied = 0;
    if (studySessions && studySessions.length > 0) {
      const sessionSeconds = studySessions.reduce((sum, s) => sum + (s.duration_seconds || 0), 0);
      totalMinutesStudied = Math.floor(sessionSeconds / 60);
    } else {
      cycles.forEach((c) => {
        c.subjects.forEach((s) => {
          totalMinutesStudied += s.studied_minutes || 0;
        });
      });
    }

    const displayHours = Math.floor(totalMinutesStudied / 60);
    const displayMinutes = totalMinutesStudied % 60;

    // Total de cadernos no catálogo do edital
    const totalNotebooksCount = catalogNotebooks.length || 201;

    // Cadernos estudados (com registros de desempenho do TEC Concursos)
    const studiedNotebookIds = new Set(learningRecords.map((r) => r.notebook_id));
    const studiedNotebooksCount = studiedNotebookIds.size;

    // Último aproveitamento cumulativo de cada caderno estudado
    const latestAccuracyByNotebook = new Map<string, number>();
    const sortedRecords = [...learningRecords].sort(
      (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    );
    sortedRecords.forEach((r) => {
      latestAccuracyByNotebook.set(r.notebook_id, r.accuracy_percentage);
    });

    // Cadernos com retenção de excelência (>= 80% ou concluídos)
    let completedNotebooks = 0;
    catalogNotebooks.forEach((nb) => {
      if (nb.is_completed) {
        completedNotebooks++;
      } else {
        const latestAcc = latestAccuracyByNotebook.get(nb.id);
        if (latestAcc !== undefined && latestAcc >= 80) {
          completedNotebooks++;
        }
      }
    });

    // Percentual de cobertura do edital em cadernos
    const editalPercent =
      totalNotebooksCount > 0
        ? Math.round((studiedNotebooksCount / totalNotebooksCount) * 100)
        : 0;

    // Retenção média global no TEC Concursos (%)
    const latestAccList = Array.from(latestAccuracyByNotebook.values());
    const globalTecRetention =
      latestAccList.length > 0
        ? Math.round(latestAccList.reduce((sum, v) => sum + v, 0) / latestAccList.length)
        : 0;

    const globalTecDecimal =
      latestAccList.length > 0
        ? (latestAccList.reduce((sum, v) => sum + v, 0) / latestAccList.length).toFixed(1)
        : '0.0';

    const tecLedStr = `${globalTecDecimal}%`;

    // Regularidade nos últimos 14 dias (dias distintos com estudo no cronômetro ou lançamento no TEC)
    const now = Date.now();
    const fourteenDaysAgo = now - 14 * 86400000;
    const activeDaysSet = new Set<string>();

    studySessions.forEach((s) => {
      const d = new Date(s.completed_at);
      if (!isNaN(d.getTime()) && d.getTime() >= fourteenDaysAgo) {
        activeDaysSet.add(d.toISOString().slice(0, 10));
      }
    });

    learningRecords.forEach((r) => {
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
      totalNotebooksCount,
      studiedNotebooksCount,
      completedNotebooksCount: completedNotebooks,
      editalPercent,
      globalTecRetention,
      globalTecDecimal,
      tecLedStr,
      regularityDays,
      totalRecordsCount: learningRecords.length,
    };
  }, [cycles, catalogNotebooks, learningRecords, studySessions]);

  // =========================================================================
  // 2. DESEMPENHO POR MATÉRIA (TODAS AS MATÉRIAS CADASTRADAS)
  // =========================================================================
  const subjectPerformance = useMemo(() => {
    return catalogSubjects.map((sub) => {
      const sCode = sub.code.toUpperCase();
      const subRecords = learningRecords.filter(
        (r) => r.subject_code?.toUpperCase() === sCode
      );

      const subjectNbs = catalogNotebooks.filter(
        (nb) => nb.subject_code?.toUpperCase() === sCode
      );
      const totalSubjectNbs = subjectNbs.length;

      const studiedSubjectNbIds = new Set(subRecords.map((r) => r.notebook_id));
      const studiedSubjectNbsCount = studiedSubjectNbIds.size;

      const latestMap = new Map<string, number>();
      const sorted = [...subRecords].sort(
        (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      );
      sorted.forEach((r) => latestMap.set(r.notebook_id, r.accuracy_percentage));

      const accList = Array.from(latestMap.values());
      const percentage =
        accList.length > 0
          ? Math.round(accList.reduce((sum, v) => sum + v, 0) / accList.length)
          : 0;

      const subPhase = getSubjectPhase(sub.code);
      const phaseCfg = PHASE_CONFIG[subPhase] || PHASE_CONFIG.bereano;

      return {
        name: sub.name,
        code: sub.code,
        group: sub.group,
        color: sub.color,
        studiedNbsCount: studiedSubjectNbsCount,
        totalSubjectNbs,
        percentage,
        recordsCount: subRecords.length,
        phase: subPhase,
        phaseCfg,
      };
    });
  }, [catalogSubjects, catalogNotebooks, learningRecords, getSubjectPhase]);

  // =========================================================================
  // 3. INSIGHTS INTELIGENTES GERADOS DINAMICAMENTE
  // =========================================================================
  const insights = useMemo(() => {
    const list: string[] = [];

    if (metrics.totalRecordsCount === 0 && metrics.totalMinutesStudied === 0) {
      list.push('Nenhum estudo ou desempenho registrado no sistema até o momento.');
      list.push('Utilize o Cronômetro no Estudo Diário para computar suas horas líquidas no Ciclo Contínuo.');
      list.push('Lance seu rendimento (%) do TEC Concursos no Controle de Aprendizado para acompanhar sua taxa de retenção por matéria.');
      return list;
    }

    if (metrics.studiedNotebooksCount > 0) {
      if (metrics.globalTecRetention >= 80) {
        list.push(`Parabéns! Sua taxa de retenção média no TEC Concursos é de ${metrics.globalTecRetention}% em ${metrics.studiedNotebooksCount} cadernos — acima da meta de excelência de 80%.`);
      } else {
        list.push(`Sua taxa de retenção média no TEC Concursos está em ${metrics.globalTecRetention}% (${metrics.studiedNotebooksCount} cadernos trabalhados). Mantenha o foco em bater 80%+ com a resolução de erros.`);
      }
    }

    list.push(`Você já trabalhou ${metrics.studiedNotebooksCount} de ${metrics.totalNotebooksCount} cadernos do edital (${metrics.editalPercent}% de cobertura do acervo).`);

    const withActivity = [...subjectPerformance].filter((s) => s.studiedNbsCount > 0);
    if (withActivity.length > 0) {
      const bestSub = [...withActivity].sort((a, b) => b.percentage - a.percentage)[0];
      list.push(`${bestSub.name} lidera seu aproveitamento com ${bestSub.percentage}% de retenção no TEC (${bestSub.studiedNbsCount} cadernos estudados).`);
    }

    if (withActivity.length > 1) {
      const lowestSub = [...withActivity].sort((a, b) => a.percentage - b.percentage)[0];
      if (lowestSub.percentage < 75) {
        list.push(`${lowestSub.name} apresenta retenção de ${lowestSub.percentage}% — priorize a criação do caderno de erros no TEC Concursos (CAAN) nas próximas voltas.`);
      }
    }

    if (metrics.regularityDays > 0) {
      list.push(`Você manteve constância de estudos em ${metrics.regularityDays} dos últimos 14 dias, acumulando ${metrics.displayHours}h ${String(metrics.displayMinutes).padStart(2, '0')}m líquidas.`);
    }

    return list;
  }, [metrics, subjectPerformance]);

  // =========================================================================
  // 4. DADOS DA SÉRIE TEMPORAL PARA O GRÁFICO (DUPLO EIXO REAL)
  // =========================================================================
  const chartData = useMemo(() => {
    const targetRecords = selectedSubjectFilter === 'geral'
      ? learningRecords
      : learningRecords.filter(
          (r) => r.subject_code?.toUpperCase() === selectedSubjectFilter.toUpperCase()
        );

    const targetSessions = selectedSubjectFilter === 'geral'
      ? studySessions
      : studySessions.filter(
          (s) => s.subject_code?.toUpperCase() === selectedSubjectFilter.toUpperCase()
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

      const inWindowSessions = targetSessions.filter((s) => {
        const d = new Date(s.completed_at);
        return !isNaN(d.getTime()) && d >= windowStart && d <= windowEnd;
      });
      const windowSeconds = inWindowSessions.reduce((sum, s) => sum + (s.duration_seconds || 0), 0);
      const hours = Math.round((windowSeconds / 3600) * 10) / 10;

      const inWindowRecords = targetRecords.filter((r) => {
        const d = new Date(r.created_at);
        return !isNaN(d.getTime()) && d >= windowStart && d <= windowEnd;
      });

      const accuracy =
        inWindowRecords.length > 0
          ? Math.round(
              inWindowRecords.reduce((sum, r) => sum + r.accuracy_percentage, 0) /
                inWindowRecords.length
            )
          : 0;

      const entriesCount = inWindowRecords.length;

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
        entriesCount,
      });
    }

    return result;
  }, [selectedPeriod, selectedSubjectFilter, learningRecords, studySessions]);

  // =========================================================================
  // 5. CÁLCULO DAS CURVAS SUAVES SVG (CATMULL-ROM SPLINE / BEZIER)
  // =========================================================================
  const svgDimensions = useMemo(
    () => ({ width: 720, height: 230, padX: 45, padY: 25, bottomH: 35 }),
    []
  );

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
      y: padY + (1 - Math.min(100, (d.hours / 6) * 100) / 100) * plotH,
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

    const areaAcc = pointsAcc.length > 0
      ? `${pathAcc} L ${pointsAcc[pointsAcc.length - 1].x},${padY + plotH} L ${pointsAcc[0].x},${padY + plotH} Z`
      : '';

    return {
      plotW,
      plotH,
      pointsAcc,
      pointsHours,
      pathAcc,
      pathHours,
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
        {/* CARD HERO: PROGRESSO DO EDITAL E RETENÇÃO NO TEC CONCURSOS */}
        {/* ========================================================= */}
        <section
          aria-label="Resumo geral de cobertura do edital e retenção"
          className="relative overflow-hidden rounded-2xl border border-primary/35 bg-gradient-to-r from-primary/20 via-[#141026] to-background-card p-6 sm:p-7 shadow-2xl shadow-primary/10"
        >
          {/* Brilho decorativo de fundo */}
          <div className="absolute -top-16 -left-16 h-56 w-56 rounded-full bg-primary/25 blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col sm:flex-row items-center gap-6 sm:gap-8">
            {/* Círculo Ampliado com Glow Lilás Neon */}
            <div className="relative flex h-28 w-28 sm:h-32 sm:w-32 shrink-0 items-center justify-center">
              <svg
                className="h-28 w-28 sm:h-32 sm:w-32 -rotate-90 transform"
                viewBox="0 0 100 100"
                role="img"
                aria-label={`Progresso do edital: ${metrics.editalPercent}% dos cadernos explorados`}
              >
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
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight drop-shadow-[0_0_12px_rgba(192,132,252,0.8)]">
                  {metrics.editalPercent}%
                </span>
                <span className="text-[9px] uppercase tracking-wider text-slate-300 font-bold -mt-0.5">
                  Edital
                </span>
              </div>
            </div>

            {/* Textos com Maior Destaque e Separação Clara entre Cobertura e Qualidade */}
            <div className="text-center sm:text-left space-y-1 sm:space-y-1.5 flex-1 min-w-0">
              <div className="flex items-center justify-center sm:justify-start gap-2">
                <BookOpen className="h-4 w-4 sm:h-5 sm:w-5 text-[#C084FC]" />
                <span className="text-xs sm:text-sm font-extrabold uppercase tracking-widest text-[#C084FC]">
                  Cobertura do Edital
                </span>
              </div>

              <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-white tracking-tight leading-tight">
                Progresso dos Cadernos do Ciclo
              </h2>

              {/* SEÇÃO INTEGRADA: COBERTURA QUANTITATIVA + QUALIDADE (LED) */}
              <div className="pt-2 sm:pt-3 flex flex-wrap items-center justify-center sm:justify-start gap-4 sm:gap-6">
                <div className="flex flex-col items-center sm:items-start">
                  <span className="text-xs sm:text-sm font-bold text-slate-200">
                    Cadernos Estudados
                  </span>
                  <span className="text-xs sm:text-sm font-mono text-slate-400 mt-0.5">
                    <strong className="text-white">{metrics.studiedNotebooksCount}</strong> de {metrics.totalNotebooksCount} cadernos
                  </span>
                </div>

                {/* Retenção Média Geral no TEC Concursos em Painel de LED */}
                <div className="flex items-center gap-3">
                  <div className="flex flex-col items-center sm:items-start">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-amber-400">
                        Retenção Global TEC
                      </span>
                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-400/10 text-amber-300 font-semibold border border-amber-400/20">
                        Qualidade
                      </span>
                    </div>
                    <div className="mt-1 inline-flex items-center rounded-xl border border-[#3E3258] bg-[#0A0716] px-3.5 py-2 shadow-[inset_0_2px_8px_rgba(0,0,0,0.9),0_0_15px_rgba(245,158,11,0.1)]">
                      <LedDotMatrix text={metrics.tecLedStr} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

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

          {/* Card 2: Cadernos trabalhados */}
          <div className="rounded-2xl border border-border/80 bg-background-card p-3.5 sm:p-4.5 flex flex-col justify-between shadow-lg">
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-xs sm:text-[13px] font-semibold text-slate-400 whitespace-nowrap truncate">
                Cadernos trabalhados
              </span>
              <div className="rounded-lg p-1.5 text-purple-400 bg-purple-500/10 shrink-0">
                <BookOpen className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3">
              <p className="text-xl sm:text-2xl font-extrabold text-white tracking-tight whitespace-nowrap">
                {metrics.studiedNotebooksCount}
              </p>
              <div className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-emerald-400 whitespace-nowrap">
                <span>
                  {metrics.completedNotebooksCount > 0
                    ? `${metrics.completedNotebooksCount} com retenção ≥ 80%`
                    : metrics.studiedNotebooksCount > 0
                    ? 'Cadernos com registros'
                    : 'Nenhum caderno ativo'}
                </span>
              </div>
            </div>
          </div>

          {/* Card 3: Retenção no TEC */}
          <div className="rounded-2xl border border-border/80 bg-background-card p-3.5 sm:p-4.5 flex flex-col justify-between shadow-lg">
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-xs sm:text-[13px] font-semibold text-slate-400 whitespace-nowrap truncate">
                Retenção no TEC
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
                      stroke={
                        metrics.globalTecRetention >= 80
                          ? '#10B981'
                          : metrics.globalTecRetention >= 60
                          ? '#F59E0B'
                          : metrics.globalTecRetention > 0
                          ? '#EF4444'
                          : '#8B5CF6'
                      }
                      strokeWidth="4"
                      strokeLinecap="round"
                      fill="transparent"
                      strokeDasharray={2 * Math.PI * 15}
                      strokeDashoffset={2 * Math.PI * 15 * (1 - metrics.globalTecRetention / 100)}
                      className="drop-shadow-[0_0_6px_rgba(139,92,246,0.6)]"
                    />
                  </svg>
                </div>

                <p className="text-xl sm:text-2xl font-extrabold text-white tracking-tight leading-none whitespace-nowrap">
                  {metrics.globalTecRetention}%
                </p>
              </div>

              <div className="mt-1 flex items-center gap-1 text-[10px] sm:text-[11px] font-semibold whitespace-nowrap">
                <span
                  className={
                    metrics.studiedNotebooksCount === 0
                      ? 'text-slate-400'
                      : metrics.globalTecRetention >= 80
                      ? 'text-emerald-400'
                      : metrics.globalTecRetention >= 60
                      ? 'text-amber-400'
                      : 'text-rose-400'
                  }
                >
                  {metrics.studiedNotebooksCount === 0
                    ? 'Aguardando registros no TEC'
                    : metrics.globalTecRetention >= 80
                    ? 'Excelente aproveitamento'
                    : metrics.globalTecRetention >= 60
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
        {/* GRÁFICO: EVOLUÇÃO DO DESEMPENHO (MOBILE-FIRST & A11Y)     */}
        {/* ========================================================= */}
        <section
          role="region"
          aria-label="Evolução do desempenho e horas líquidas"
          className="rounded-2xl border border-border/80 bg-background-card p-4 sm:p-6 shadow-xl"
        >
          {/* Cabeçalho do Card com Seletor de Disciplina e Período */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                <span>Evolução do desempenho</span>
                <span className="text-xs font-normal text-slate-400 hidden sm:inline">
                  &bull; Duplo eixo
                </span>
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">
                Retenção no TEC (%) vs Horas Líquidas no Cronômetro
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 self-start sm:self-center">
              {/* Dropdown de Disciplina / Geral */}
              <div className="relative">
                <select
                  value={selectedSubjectFilter}
                  onChange={(e) => setSelectedSubjectFilter(e.target.value)}
                  aria-label="Filtrar gráfico por disciplina"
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
              <div
                className="flex items-center gap-1 rounded-xl bg-background/80 p-1 border border-border/70"
                role="group"
                aria-label="Selecionar intervalo de tempo"
              >
                {(['7', '30', '90'] as const).map((period) => (
                  <button
                    key={period}
                    type="button"
                    onClick={() => setSelectedPeriod(period)}
                    aria-pressed={selectedPeriod === period}
                    aria-label={`Visualizar últimos ${period === '7' ? '7 dias' : period === '30' ? '30 dias' : '90 dias'}`}
                    className={`rounded-lg px-2.5 sm:px-3 py-1 text-xs font-semibold transition ${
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

          {/* Gráfico SVG Responsivo (Sem scroll horizontal forçado no Mobile) */}
          {chartData.every((d) => d.accuracy === 0 && d.hours === 0) ? (
            <div className="rounded-2xl border border-dashed border-border/80 bg-[#120E22]/90 p-6 sm:p-8 text-center my-3 backdrop-blur-md">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 border border-primary/20 text-primary-light mb-3">
                <TrendingUp className="h-6 w-6" />
              </div>
              <h3 className="text-sm sm:text-base font-bold text-white">
                Pronto para acompanhar sua evolução?
              </h3>
              <p className="mt-1 text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                Seu gráfico de retenção no TEC e horas de estudo será traçado automaticamente conforme você cronometra suas sessões no Estudo Diário e lança seus desempenhos no Controle de Aprendizado.
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-primary/20 hover:bg-primary-hover transition"
                >
                  <span>Iniciar Estudo no Cronômetro</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/controle-aprendizado"
                  className="inline-flex items-center gap-2 rounded-xl border border-border/80 bg-[#1A1630] px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white hover:border-primary/50 transition"
                >
                  <span>Lançar no Controle</span>
                </Link>
              </div>
            </div>
          ) : (
            <div className="relative w-full pt-2">
              <svg
                viewBox={`0 0 ${svgDimensions.width} ${svgDimensions.height}`}
                className="w-full h-auto select-none"
                role="img"
                aria-label="Gráfico de retenção no TEC e horas de estudo ao longo do tempo"
              >
                <title>Gráfico de Evolução do Desempenho</title>
                <desc>Evolução de horas líquidas estudadas e taxa de retenção no TEC Concursos</desc>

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
                        x={svgDimensions.padX - 8}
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

                {/* Curva Azul Ciano: Horas Líquidas de Estudo */}
                <path
                  d={plotMetrics.pathHours}
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />

                {/* Curva Lilás Neon Principal: Taxa de Retenção no TEC Concursos (com Glow Intenso) */}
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

                {/* Pontos Interativos com Suporte a Toque Mobile e A11y via Teclado */}
                {plotMetrics.pointsAcc.map((pt, i) => {
                  const isHovered = hoveredPointIndex === i;
                  return (
                    <g
                      key={i}
                      className="cursor-pointer focus:outline-none"
                      role="button"
                      tabIndex={0}
                      aria-label={`Ponto ${pt.data.label}: Retenção ${pt.data.accuracy}%, Horas ${pt.data.hours}h`}
                      onMouseEnter={() => setHoveredPointIndex(i)}
                      onMouseLeave={() => setHoveredPointIndex(null)}
                      onClick={() => setHoveredPointIndex(hoveredPointIndex === i ? null : i)}
                      onTouchStart={(e) => {
                        e.stopPropagation();
                        setHoveredPointIndex(hoveredPointIndex === i ? null : i);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setHoveredPointIndex(hoveredPointIndex === i ? null : i);
                        }
                      }}
                    >
                      {/* Linha vertical tracejada ao passar o mouse ou tocar */}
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
                        r={isHovered ? 6 : 4}
                        fill="#141026"
                        stroke="#C084FC"
                        strokeWidth={isHovered ? 2.5 : 2}
                        filter="url(#neonGlow)"
                        className="transition-all"
                      />

                      {/* Hit target amplo (mínimo 44px) para acessibilidade ao toque no celular */}
                      <rect
                        x={pt.x - 22}
                        y={svgDimensions.padY}
                        width={44}
                        height={plotMetrics.plotH + 20}
                        fill="transparent"
                      />
                    </g>
                  );
                })}
              </svg>

              {/* Tooltip Flutuante Inteligente (com clamping para não estourar telas pequenas) */}
              {hoveredPointIndex !== null && chartData[hoveredPointIndex] && (
                <div
                  className="absolute z-20 rounded-xl border border-primary/40 bg-[#161327]/95 p-3 shadow-2xl backdrop-blur-md text-xs space-y-1 max-w-[220px]"
                  style={{
                    left: `${Math.min(82, Math.max(18, (plotMetrics.pointsAcc[hoveredPointIndex].x / svgDimensions.width) * 100))}%`,
                    top: '12px',
                    transform: 'translateX(-50%)',
                  }}
                >
                  <div className="flex items-center justify-between border-b border-border/60 pb-1 gap-2">
                    <p className="font-bold text-white">
                      {chartData[hoveredPointIndex].label}
                    </p>
                    <button
                      type="button"
                      onClick={() => setHoveredPointIndex(null)}
                      className="text-slate-400 hover:text-white p-0.5"
                      aria-label="Fechar detalhes"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                  <div className="flex items-center gap-2 text-purple-300">
                    <span className="h-2 w-2 rounded-full bg-purple-400" />
                    <span>Retenção TEC: <strong>{chartData[hoveredPointIndex].accuracy}%</strong></span>
                  </div>
                  <div className="flex items-center gap-2 text-sky-300">
                    <span className="h-2 w-2 rounded-full bg-sky-400" />
                    <span>Horas líquidas: <strong>{chartData[hoveredPointIndex].hours}h</strong></span>
                  </div>
                  {chartData[hoveredPointIndex].entriesCount > 0 && (
                    <div className="flex items-center gap-2 text-amber-300">
                      <span className="h-2 w-2 rounded-full bg-amber-400" />
                      <span>Lançamentos no TEC: <strong>{chartData[hoveredPointIndex].entriesCount}</strong></span>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Legenda das Linhas */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-6 pt-3 border-t border-border/50 text-xs text-slate-400">
            <span className="flex items-center gap-2">
              <span className="h-1 w-5 rounded-full bg-[#C084FC] shadow-[0_0_8px_rgba(192,132,252,0.8)]" />
              <span className="text-slate-300">Retenção no TEC (%)</span>
            </span>
            <span className="flex items-center gap-2">
              <span className="h-1 w-5 rounded-full bg-[#38BDF8]" />
              <span className="text-slate-300">Horas de estudo líquidas</span>
            </span>
          </div>
        </section>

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
              <div role="list" className="space-y-4 max-h-[480px] overflow-y-auto pr-1">
                {subjectPerformance.map((sub) => (
                  <div key={sub.code} role="listitem" className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs sm:text-sm">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-semibold text-slate-200 truncate">
                          {sub.name}
                        </span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${sub.phaseCfg.bg} ${sub.phaseCfg.color} ${sub.phaseCfg.border} shrink-0`}
                          title={sub.phaseCfg.desc}
                        >
                          {sub.phaseCfg.icon} {sub.phaseCfg.label}
                        </span>
                      </div>
                      <span className="text-slate-400 text-xs shrink-0 ml-2">
                        <strong className="text-white">{sub.percentage}%</strong> ({sub.studiedNbsCount}/{sub.totalSubjectNbs} cadernos)
                      </span>
                    </div>

                    {/* Barra de progresso horizontal semântica */}
                    <div className="h-2.5 w-full rounded-full bg-[#1F1A35] overflow-hidden border border-border/40">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${
                          sub.percentage >= 80
                            ? 'bg-gradient-to-r from-emerald-500 to-teal-400 shadow-[0_0_10px_rgba(16,185,129,0.5)]'
                            : sub.percentage >= 60
                            ? 'bg-gradient-to-r from-amber-500 to-orange-400 shadow-[0_0_10px_rgba(245,158,11,0.5)]'
                            : sub.percentage > 0
                            ? 'bg-gradient-to-r from-rose-500 to-pink-500 shadow-[0_0_10px_rgba(244,63,94,0.5)]'
                            : 'bg-slate-700'
                        }`}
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
