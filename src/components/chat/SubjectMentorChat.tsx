'use client';

import React, { useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { SubjectChatMessage, SubjectMethodPhase } from '@/types/database';
import {
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Layers,
  Clock,
  Bot,
  Shield,
  ArrowRight,
  Compass,
  Check,
} from 'lucide-react';

interface SubjectMentorChatProps {
  subjectCode: string;
  subjectName: string;
  subjectColor?: string;
  phase: SubjectMethodPhase;
  messages: SubjectChatMessage[];
  onConfirmTecAction: (messageId: string) => void;
  onOpenInitialCycleModal?: () => void;
  activeCycleSubjectsCount?: number;
  catalogSubjectsCount?: number;
  unresolvedErrorsCount?: number;
}

export const PHASE_CONFIG: Record<
  SubjectMethodPhase,
  {
    label: string;
    icon: string;
    color: string;
    bg: string;
    border: string;
    desc: string;
  }
> = {
  bereano: {
    label: 'Bereiano',
    icon: '📜',
    color: 'text-amber-400',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/30',
    desc: 'Você é Bereiano: desbravamento com leitura atenta dos comentários no TEC Concursos.',
  },
  discipulo: {
    label: 'Discípulo',
    icon: '🛡️',
    color: 'text-blue-400',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/30',
    desc: 'Você é Discípulo: refinamento sequencial sistemático e redução drástica de erros.',
  },
  obreiro_aprovado: {
    label: 'Obreiro Aprovado',
    icon: '⚔️',
    color: 'text-purple-400',
    bg: 'bg-purple-500/10',
    border: 'border-purple-500/30',
    desc: 'Você é Obreiro Aprovado: cadernos dominados em Stand By e agrupados em CAAN.',
  },
  apologista: {
    label: 'Apologista',
    icon: '👑',
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/30',
    desc: 'Você é Apologista: maestria e síntese no Caderno Mestre Consolidado.',
  },
};

export const SubjectMentorChat: React.FC<SubjectMentorChatProps> = ({
  subjectCode,
  subjectName,
  subjectColor = '#8B5CF6',
  phase,
  messages,
  onConfirmTecAction,
  onOpenInitialCycleModal,
  activeCycleSubjectsCount = 0,
  catalogSubjectsCount = 0,
  unresolvedErrorsCount = 0,
}) => {
  const router = useRouter();
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const phaseInfo = PHASE_CONFIG[phase] || PHASE_CONFIG.bereano;

  // Filtra mensagens da matéria ativa ou avisos globais
  const relevantMessages = messages
    .filter(
      (m) =>
        m.subject_code.toUpperCase() === subjectCode.toUpperCase() ||
        m.subject_code === 'TODAS'
    )
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

  // Rola automaticamente para a última mensagem
  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [relevantMessages.length]);

  const formatTime = (isoString?: string) => {
    if (!isoString) return '';
    try {
      const d = new Date(isoString);
      return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  // Determina o passo ativo do abençoado no Método do Ciclo Contínuo
  const pendingTecAction = relevantMessages.find(
    (m) => m.metadata?.tec_action_required && !m.metadata?.tec_action_completed
  );

  return (
    <div className="flex flex-col min-h-[440px] max-h-[640px] lg:h-[650px] rounded-3xl border border-border bg-background-card shadow-2xl overflow-hidden">
      {/* ========================================================= */}
      {/* 1. CABEÇALHO DO MENTOR: IDENTIDADE & MÉTODO DO CICLO       */}
      {/* ========================================================= */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-border/80 bg-background-elevated/70 backdrop-blur-md shrink-0">
        <div className="flex items-center gap-3">
          <div
            className="flex h-11 w-11 items-center justify-center rounded-2xl shadow-lg relative shrink-0"
            style={{
              backgroundColor: `${subjectColor}20`,
              border: `1.5px solid ${subjectColor}60`,
            }}
          >
            <Bot className="h-6 w-6 text-white" />
            <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 ring-2 ring-background">
              <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
            </span>
          </div>

          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base font-bold text-white tracking-wide">
                Mentor Cronos
              </h3>
              <span className="text-xs text-slate-400 font-medium">
                • {subjectName}
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">
              Guia Passo a Passo • Método do Ciclo Contínuo
            </p>
          </div>
        </div>

        {/* Badge da Fase Metodológica da Matéria */}
        <div
          className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border ${phaseInfo.border} ${phaseInfo.bg} shrink-0`}
        >
          <span className="text-base">{phaseInfo.icon}</span>
          <div className="text-right">
            <span
              className={`block text-[10px] font-black uppercase tracking-wider ${phaseInfo.color}`}
            >
              {phaseInfo.label}
            </span>
            <span className="text-[9px] text-slate-400 hidden sm:inline">
              Ciclo Contínuo
            </span>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 2. CARD EM DESTAQUE: SUA PRÓXIMA AÇÃO (PASSO ATIVO)       */}
      {/* ========================================================= */}
      <div className="p-4 bg-background-elevated/40 border-b border-border/60 shrink-0">
        <div className="rounded-2xl border border-primary/40 bg-gradient-to-br from-primary/15 via-background-card to-background-card p-4 space-y-3 shadow-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-white shadow-sm">
                <Compass className="h-4 w-4" />
              </div>
              <span className="text-xs font-black uppercase tracking-wider text-primary-light">
                Sua Próxima Ação no Sistema
              </span>
            </div>
            <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
              Instrução Ativa
            </span>
          </div>

          {/* Cenário 1: Sem matérias no catálogo */}
          {catalogSubjectsCount === 0 ? (
            <div className="space-y-2">
              <p className="text-xs text-slate-200 leading-relaxed">
                Olá, <strong className="text-amber-300 font-semibold">abençoado</strong>! 
                Bem-vindo ao Cronos no Método do Ciclo Contínuo. O primeiro passo da sua preparação é 
                cadastrar as matérias e os cadernos do seu edital.
              </p>
              <button
                type="button"
                onClick={() => router.push('/cadernos')}
                className="inline-flex items-center gap-2 rounded-xl bg-primary hover:bg-primary-hover px-4 py-2 text-xs font-bold text-white shadow-md shadow-primary/30 transition active:scale-95"
              >
                <span>Ir para Matérias e Cadernos</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ) : activeCycleSubjectsCount < 3 ? (
            /* Cenário 2: Tem catálogo, mas o Ciclo 1 ainda não tem as 3 matérias */
            <div className="space-y-2">
              <p className="text-xs text-slate-200 leading-relaxed">
                <strong className="text-amber-300 font-semibold">Abençoado</strong>, suas disciplinas estão cadastradas no acervo! 
                Agora selecione suas <strong className="text-white">3 matérias iniciais</strong> para o sistema gerar 
                automaticamente os <strong className="text-white">5 primeiros cadernos sequenciais</strong> de cada uma.
              </p>
              <button
                type="button"
                onClick={() => onOpenInitialCycleModal && onOpenInitialCycleModal()}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-indigo-600 px-4 py-2 text-xs font-black text-white shadow-md shadow-primary/30 transition hover:brightness-110 active:scale-95"
              >
                <Sparkles className="h-4 w-4 text-amber-300" />
                <span>Escolher 3 Matérias Iniciais</span>
              </button>
            </div>
          ) : pendingTecAction ? (
            /* Cenário 3: Agrupamento pendente no TEC Concursos */
            <div className="space-y-2">
              <p className="text-xs text-slate-200 leading-relaxed">
                <strong className="text-amber-300 font-semibold">Abençoado</strong>, você completou a bateria sequencial no TEC Concursos! 
                Crie o caderno agrupado <strong className="text-purple-300 font-bold">{pendingTecAction.metadata?.grouped_code || 'CAAN'}</strong> no TEC e confirme abaixo.
              </p>
              <button
                type="button"
                onClick={() => onConfirmTecAction(pendingTecAction.id)}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-md transition active:scale-95"
              >
                <Check className="h-4 w-4 text-emerald-400 stroke-[3]" />
                <span>Confirmar Agrupamento no TEC</span>
              </button>
            </div>
          ) : unresolvedErrorsCount > 0 ? (
            /* Cenário 4: Caderno com erros a zerar */
            <div className="space-y-2">
              <p className="text-xs text-slate-200 leading-relaxed">
                <strong className="text-amber-300 font-semibold">Abençoado</strong>, você possui cadernos com erros pendentes de refação. 
                Filtre apenas as questões erradas no TEC Concursos, zere os erros até 100% e lance o novo percentual ao lado.
              </p>
            </div>
          ) : (
            /* Cenário Padrão de Estudo Ativo */
            <div className="space-y-2">
              <p className="text-xs text-slate-200 leading-relaxed">
                <strong className="text-amber-300 font-semibold">Abençoado</strong>, sua grade do Ciclo Contínuo está ativa! 
                Cumpra seus blocos líquidos no cronômetro e lance o percentual obtido nos cadernos sequenciais do TEC ao lado.
              </p>
              <button
                type="button"
                onClick={() => router.push('/')}
                className="inline-flex items-center gap-2 rounded-xl bg-background-elevated hover:bg-border/60 border border-border px-3.5 py-1.5 text-xs font-bold text-slate-200 transition active:scale-95"
              >
                <Clock className="h-3.5 w-3.5 text-primary-light" />
                <span>Abrir Cronômetro de Estudo</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ========================================================= */}
      {/* 3. TIMELINE DE INSTRUÇÕES E MARCOS DO MENTOR              */}
      {/* ========================================================= */}
      <div
        ref={chatScrollRef}
        className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 scroll-smooth"
      >
        {relevantMessages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-6 space-y-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary-light">
              <Compass className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-white">
                Linha de Orientação do Ciclo Contínuo
              </h4>
              <p className="text-xs text-slate-400 max-w-sm">
                Abençoado, cada marco, percentual lançado e avanço de fase será registrado aqui em tempo real pelo Mentor Cronos.
              </p>
            </div>
          </div>
        ) : (
          relevantMessages.map((msg) => {
            const isTecAction = msg.type === 'acao_tec' || msg.metadata?.tec_action_required;
            const isActionDone = Boolean(msg.metadata?.tec_action_completed);
            const isPhaseChange = msg.type === 'mudanca_fase';

            return (
              <div key={msg.id} className="flex items-start gap-3 text-left">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary/20 text-primary-light border border-primary/30 shrink-0 mt-0.5">
                  <Bot className="h-4 w-4" />
                </div>

                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span className="font-bold text-primary-light">Mentor Cronos</span>
                    <span className="text-[10px] text-slate-500 font-mono">
                      {formatTime(msg.created_at)}
                    </span>
                  </div>

                  <div className="rounded-2xl rounded-tl-sm p-3.5 sm:p-4 text-xs sm:text-[13px] leading-relaxed border bg-background-elevated/80 border-border/80 text-slate-100 shadow-md">
                    {/* Alerta Visual de Mudança de Fase */}
                    {isPhaseChange && (
                      <div className="mb-2 flex items-center gap-1.5 rounded-lg bg-emerald-500/20 border border-emerald-500/40 px-2.5 py-1 text-[11px] font-black text-emerald-300">
                        <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                        <span>AVANÇO NO MÉTODO DO CICLO CONTÍNUO!</span>
                      </div>
                    )}

                    {/* Texto Principal da Orientação */}
                    <p className="whitespace-pre-line">{msg.message}</p>

                    {/* Card de Ação Requerida no TEC Concursos */}
                    {isTecAction && (
                      <div className="mt-3.5 pt-3 border-t border-border/80">
                        <div className="rounded-xl border border-purple-500/40 bg-purple-500/10 p-3.5 space-y-2.5">
                          <div className="flex items-center gap-2">
                            <Layers className="h-4 w-4 text-purple-400 shrink-0" />
                            <span className="text-xs font-extrabold text-purple-300 uppercase tracking-wide">
                              Ação no TEC Concursos
                            </span>
                          </div>

                          <p className="text-[11px] text-slate-300 leading-normal">
                            Cadernos aptos para agrupamento:{' '}
                            <strong className="text-white">
                              {msg.metadata?.merged_notebooks?.join(' + ') || 'Cadernos Dominados'}
                            </strong>
                            . Crie a pasta unificada no TEC Concursos como{' '}
                            <strong className="text-purple-300">
                              {msg.metadata?.grouped_code || 'Caderno Agrupado'}
                            </strong>
                            .
                          </p>

                          <div>
                            {isActionDone ? (
                              <div className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/20 border border-emerald-500/40 px-3 py-1.5 text-xs font-bold text-emerald-300">
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                                <span>Agrupamento Confirmado no TEC ✅</span>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => onConfirmTecAction(msg.id)}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 px-3.5 py-2 text-xs font-bold text-white shadow-md shadow-purple-600/30 transition hover:scale-[1.02] active:scale-[0.98]"
                              >
                                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                                <span>Confirmar Agrupamento no TEC!</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* ========================================================= */}
      {/* 4. RODAPÉ DE STATUS DO MENTOR (SEM DIGITAÇÃO)             */}
      {/* ========================================================= */}
      <div className="px-5 py-3 border-t border-border/80 bg-background-elevated/70 backdrop-blur-md flex items-center justify-between text-xs text-slate-400 shrink-0">
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-semibold text-slate-300 text-[11px]">
            Mentor Cronos Conectado
          </span>
        </div>
        <span className="text-[10px] text-slate-500 font-medium">
          Método do Ciclo Contínuo
        </span>
      </div>
    </div>
  );
};
