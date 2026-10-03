'use client';

import React, { useState, useRef, useEffect } from 'react';
import { SubjectChatMessage, SubjectMethodPhase } from '@/types/database';
import {
  Send,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Award,
  Layers,
  Clock,
  Bot,
  User,
  Shield,
  BookOpen,
} from 'lucide-react';

interface SubjectMentorChatProps {
  subjectCode: string;
  subjectName: string;
  subjectColor?: string;
  phase: SubjectMethodPhase;
  messages: SubjectChatMessage[];
  onSendMessage: (message: string) => void;
  onConfirmTecAction: (messageId: string) => void;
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
    label: 'Bereano',
    icon: '📜',
    color: 'text-amber-400',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/30',
    desc: 'Desbravamento Teórico & Comentários do TEC',
  },
  discipulo: {
    label: 'Discípulo',
    icon: '🛡️',
    color: 'text-blue-400',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/30',
    desc: 'Passadas Sequenciais & Refinamento de Erros',
  },
  obreiro_aprovado: {
    label: 'Obreiro Aprovado',
    icon: '⚔️',
    color: 'text-purple-400',
    bg: 'bg-purple-500/10',
    border: 'border-purple-500/30',
    desc: 'Agrupamento Sucessivo no TEC Concursos',
  },
  apologista: {
    label: 'Apologista',
    icon: '👑',
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/30',
    desc: 'Maestria Plena & Caderno Mestre Único',
  },
};

export const SubjectMentorChat: React.FC<SubjectMentorChatProps> = ({
  subjectCode,
  subjectName,
  subjectColor = '#8B5CF6',
  phase,
  messages,
  onSendMessage,
  onConfirmTecAction,
}) => {
  const [inputText, setInputText] = useState('');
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    onSendMessage(inputText.trim());
    setInputText('');
  };

  const formatTime = (isoString?: string) => {
    if (!isoString) return '';
    try {
      const d = new Date(isoString);
      return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  return (
    <div className="flex flex-col h-[650px] rounded-3xl border border-border bg-background-card shadow-2xl overflow-hidden">
      {/* ========================================================= */}
      {/* 1. CABEÇALHO DO CHAT COM IDENTIDADE DO MENTOR & FASE      */}
      {/* ========================================================= */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-border/80 bg-background-elevated/60 backdrop-blur-md">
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
              Condução contínua de estudos, registros e avanço de passadas
            </p>
          </div>
        </div>

        {/* Badge da Fase Metodológica da Matéria */}
        <div
          className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border ${phaseInfo.border} ${phaseInfo.bg} shrink-0`}
        >
          <span className="text-base">{phaseInfo.icon}</span>
          <div className="text-right">
            <span className={`block text-xs font-black uppercase tracking-wider ${phaseInfo.color}`}>
              Fase {phaseInfo.label}
            </span>
            <span className="hidden sm:block text-[10px] text-slate-400 font-medium">
              {phaseInfo.desc}
            </span>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 2. ÁREA ROLÁVEL DE MENSAGENS                              */}
      {/* ========================================================= */}
      <div
        ref={chatScrollRef}
        className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 scroll-smooth"
      >
        {relevantMessages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center px-4">
            <Bot className="h-12 w-12 text-slate-600 mb-3" />
            <p className="text-sm font-semibold text-slate-300">
              Nenhuma mensagem registrada ainda para {subjectName}.
            </p>
            <p className="text-xs text-slate-500 mt-1 max-w-sm">
              Lance sua primeira bateria de questões no painel lateral ou digite uma anotação de estudos abaixo para iniciar o diálogo!
            </p>
          </div>
        ) : (
          relevantMessages.map((msg) => {
            const isMentor = msg.sender === 'mentor';
            const isTecAction = msg.type === 'acao_tec' || Boolean(msg.metadata?.tec_action_required);
            const isPhaseChange = msg.type === 'mudanca_fase';
            const isActionDone = Boolean(msg.metadata?.tec_action_completed);

            return (
              <div
                key={msg.id}
                className={`flex gap-3 max-w-[92%] sm:max-w-[85%] ${
                  isMentor ? 'self-start mr-auto' : 'self-end ml-auto flex-row-reverse'
                }`}
              >
                {/* Avatar */}
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-xl shrink-0 mt-1 shadow-md ${
                    isMentor
                      ? 'bg-gradient-to-tr from-primary to-indigo-600 text-white'
                      : 'bg-slate-700 text-slate-200'
                  }`}
                >
                  {isMentor ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
                </div>

                {/* Balão de Mensagem */}
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className={`flex items-center gap-2 ${isMentor ? '' : 'justify-end'}`}>
                    <span className="text-[11px] font-bold text-slate-300">
                      {msg.sender_name}
                    </span>
                    <span className="text-[10px] text-slate-500">
                      {formatTime(msg.created_at)}
                    </span>
                  </div>

                  <div
                    className={`rounded-2xl p-4 text-xs sm:text-sm leading-relaxed shadow-sm transition ${
                      isMentor
                        ? 'bg-background-elevated/90 border border-border-default/80 text-slate-200'
                        : 'bg-primary/25 border border-primary/40 text-white'
                    }`}
                  >
                    {/* Alerta de Mudança de Fase */}
                    {isPhaseChange && (
                      <div className="mb-2.5 flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500/20 to-purple-500/20 border border-amber-500/30 px-3 py-1.5">
                        <Award className="h-4 w-4 text-amber-400 shrink-0" />
                        <span className="text-xs font-black uppercase tracking-wider text-amber-300">
                          {msg.metadata?.new_phase === 'apologista'
                            ? '👑 APOLOGISTA ALCANÇADO!'
                            : msg.metadata?.new_phase === 'obreiro_aprovado'
                            ? '⚔️ EVOLUÇÃO PARA OBREIRO APROVADO!'
                            : '🛡️ EVOLUÇÃO PARA DISCÍPULO!'}
                        </span>
                      </div>
                    )}

                    {/* Texto Principal da Mensagem */}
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
                            Cadernos aptos para fusão:{' '}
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
                                <span>Já realizei o agrupamento no TEC!</span>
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
      {/* 3. BARRA DE ENVIO DE ANOTAÇÕES / DÚVIDAS DO ALUNO         */}
      {/* ========================================================= */}
      <form
        onSubmit={handleSubmit}
        className="p-3.5 border-t border-border/80 bg-background-elevated/70 backdrop-blur-md flex items-center gap-2.5"
      >
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={`Digite uma anotação, reflexão ou dúvida em ${subjectName}...`}
          className="flex-1 rounded-2xl border border-border/90 bg-background/80 px-4 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition"
        />

        <button
          type="submit"
          disabled={!inputText.trim()}
          className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-r from-primary to-indigo-600 text-white font-bold transition hover:opacity-95 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed shrink-0 shadow-md shadow-primary/25"
          title="Enviar anotação"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
};
