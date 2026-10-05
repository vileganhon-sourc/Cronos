'use client';

import React, { useState } from 'react';
import { X, RotateCcw, AlertTriangle, ShieldCheck, Check } from 'lucide-react';

interface ResetSessionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmReset: (resetQuestions: boolean) => void;
}

export function ResetSessionsModal({
  isOpen,
  onClose,
  onConfirmReset,
}: ResetSessionsModalProps) {
  const [resetQuestions, setResetQuestions] = useState(false);

  if (!isOpen) return null;

  const handleConfirm = () => {
    onConfirmReset(resetQuestions);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-4 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-md rounded-3xl border border-rose-500/40 bg-[#161020] p-5 sm:p-6 shadow-[0_0_50px_rgba(244,63,94,0.2)] animate-in zoom-in-95 duration-150">
        {/* Header do Modal */}
        <div className="flex items-center justify-between border-b border-border/60 pb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30">
              <RotateCcw className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Resetar Sessões de Estudo</h3>
              <p className="text-xs text-rose-300 font-medium">Reiniciar progresso do ciclo</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-background-elevated hover:text-white transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Explicação de Segurança */}
        <div className="mt-4 space-y-3">
          <div className="rounded-2xl border border-rose-500/30 bg-rose-950/20 p-3.5 text-xs text-slate-200">
            <p className="font-semibold text-rose-300 flex items-center gap-1.5 mb-1">
              <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
              <span>O que será zerado:</span>
            </p>
            <ul className="list-disc list-inside space-y-1 text-slate-300 pl-1">
              <li>Tempo estudado e blocos preenchidos em todas as disciplinas</li>
              <li>Cadernos atribuídos aos blocos de estudo</li>
              <li>O cronômetro voltará para o início do Ciclo Contínuo</li>
            </ul>
          </div>

          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-3.5 text-xs text-slate-200">
            <p className="font-semibold text-emerald-300 flex items-center gap-1.5 mb-1">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>O que será 100% PRESERVADO:</span>
            </p>
            <ul className="list-disc list-inside space-y-1 text-slate-300 pl-1">
              <li>Todos os Ciclos criados e suas configurações</li>
              <li>Todas as Matérias cadastradas (nomes, cores e ordem)</li>
              <li>Todos os Cadernos de Questões do acervo</li>
            </ul>
          </div>

          {/* Opção Opcional: Zerar também questões */}
          <div
            onClick={() => setResetQuestions(!resetQuestions)}
            className="flex items-center justify-between rounded-2xl border border-border/80 bg-background/50 p-3.5 cursor-pointer transition hover:bg-background/80"
          >
            <div>
              <span className="text-xs font-bold text-slate-200">
                Zerar também resoluções de questões
              </span>
              <p className="text-[11px] text-slate-400">
                Limpa estatísticas de acertos/erros para começar do zero
              </p>
            </div>
            <div
              className={`flex h-5 w-5 items-center justify-center rounded-lg border transition ${
                resetQuestions
                  ? 'bg-rose-500 border-rose-500 text-white'
                  : 'border-border bg-background-elevated text-transparent'
              }`}
            >
              <Check className="h-3.5 w-3.5 stroke-[3]" />
            </div>
          </div>
        </div>

        {/* Ações */}
        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-border/60 mt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-border px-4 py-2.5 text-xs font-semibold text-slate-300 hover:bg-background-elevated hover:text-white transition"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-rose-600 to-rose-700 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-rose-600/30 hover:from-rose-500 hover:to-rose-600 active:scale-95 transition"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Confirmar Reset de Sessões</span>
          </button>
        </div>
      </div>
    </div>
  );
}
