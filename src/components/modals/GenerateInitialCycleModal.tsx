'use client';

import React, { useState } from 'react';
import { CatalogSubject } from '@/context/StudyContext';
import { NotebookItem } from '@/data/initialNotebooks';
import { Sparkles, Check, AlertCircle, AlertTriangle, RotateCcw, X, Layers, ArrowRight, BookOpen } from 'lucide-react';

interface GenerateInitialCycleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGenerate: (selectedCodes: string[]) => void;
  catalogSubjects: CatalogSubject[];
  catalogNotebooks: NotebookItem[];
  isResetMode?: boolean;
}

export const GenerateInitialCycleModal: React.FC<GenerateInitialCycleModalProps> = ({
  isOpen,
  onClose,
  onGenerate,
  catalogSubjects,
  catalogNotebooks,
  isResetMode = false,
}) => {
  const [selectedCodes, setSelectedCodes] = useState<string[]>([]);

  if (!isOpen) return null;

  const toggleSelect = (code: string) => {
    if (selectedCodes.includes(code)) {
      setSelectedCodes((prev) => prev.filter((c) => c !== code));
    } else {
      if (selectedCodes.length >= 3) {
        return; // Limite de 3 matérias
      }
      setSelectedCodes((prev) => [...prev, code]);
    }
  };

  const handleConfirm = () => {
    if (selectedCodes.length !== 3) return;
    onGenerate(selectedCodes);
    onClose();
  };

  const hasEnoughSubjects = catalogSubjects.length >= 3;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl rounded-3xl border border-border bg-background-card p-5 sm:p-7 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
        {/* Cabeçalho do Modal */}
        <div className="flex items-start justify-between border-b border-border/60 pb-4">
          <div className="flex items-center gap-3">
            <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ring-1 shrink-0 ${
              isResetMode
                ? 'bg-amber-500/20 text-amber-300 ring-amber-500/40'
                : 'bg-primary/20 text-primary-light ring-primary/40'
            }`}>
              {isResetMode ? (
                <RotateCcw className="h-6 w-6 text-amber-300" />
              ) : (
                <Sparkles className="h-6 w-6 text-primary-light" />
              )}
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-white tracking-wide">
                {isResetMode
                  ? 'Reiniciar Ciclo Inicial (3 Matérias)'
                  : 'Configurar Ciclo Inicial do Ciclo Contínuo'}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Escolha 3 disciplinas do seu edital. O sistema vinculará os 5 primeiros cadernos sequenciais de cada uma.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-background-elevated hover:text-white transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Alerta de Reinício (quando o ciclo já está ativo) */}
        {isResetMode && (
          <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
              <AlertTriangle className="h-4 w-4" />
              <span>Atenção: Reinício de Ciclo em Andamento</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Abençoado, seu ciclo atual já possui matérias ativas. Confirmar esta ação reiniciará a fila do seu <strong className="text-white font-semibold">Ciclo Contínuo</strong> para as 3 disciplinas selecionadas e zerará os blocos da volta atual. Suas horas estudadas hoje e seus históricos de questões no TEC Concursos permanecerão salvos intactos no banco de dados.
            </p>
          </div>
        )}

        {/* Instrução Pedagógica */}
        <div className="rounded-2xl border border-primary/30 bg-primary/10 p-4 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-bold text-primary-light">
            <Layers className="h-4 w-4" />
            <span>Regra do Método do Ciclo Contínuo</span>
          </div>
          <p className="text-xs text-slate-200 leading-relaxed">
            Abençoado, como <strong className="text-white font-semibold">Bereiano</strong>, para iniciar sua preparação de alto rendimento sem sobrecarga, você estuda 
            <strong className="text-white font-semibold"> 3 disciplinas prioritárias no Ciclo Contínuo</strong>. 
            Para cada matéria selecionada, o sistema carregará automaticamente uma bateria inicial de 
            <strong className="text-white font-semibold"> 5 cadernos em ordem sequencial</strong> do TEC Concursos.
          </p>
        </div>

        {/* Verificação de Acervo de Disciplinas */}
        {!hasEnoughSubjects ? (
          <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-5 text-center space-y-3">
            <AlertCircle className="h-8 w-8 text-amber-400 mx-auto" />
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-amber-200">
                Abençoado, você precisa de pelo menos 3 disciplinas no acervo!
              </h3>
              <p className="text-xs text-slate-300">
                Você possui atualmente {catalogSubjects.length} disciplina(s) cadastrada(s). 
                Cadastre as matérias do seu edital em Matérias e Cadernos antes de gerar seu Ciclo Contínuo.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-black hover:bg-amber-400 transition"
            >
              <span>Ir para Matérias e Cadernos</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-300 uppercase tracking-wider">
                Selecione suas 3 Matérias de Largada
              </span>
              <span
                className={`font-mono font-bold px-2.5 py-0.5 rounded-full ${
                  selectedCodes.length === 3
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'bg-background-elevated text-slate-400 border border-border'
                }`}
              >
                {selectedCodes.length} de 3 selecionadas
              </span>
            </div>

            {/* Grid de Disciplinas para Seleção */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-60 overflow-y-auto pr-1">
              {catalogSubjects.map((sub) => {
                const isSelected = selectedCodes.includes(sub.code);
                const subNotebooksCount = catalogNotebooks.filter(
                  (n) => n.subject_code.toUpperCase() === sub.code.toUpperCase()
                ).length;

                return (
                  <button
                    key={sub.code}
                    type="button"
                    onClick={() => toggleSelect(sub.code)}
                    className={`rounded-2xl border p-3.5 text-left transition flex items-center justify-between gap-3 relative cursor-pointer active:scale-[0.98] ${
                      isSelected
                        ? 'border-primary bg-primary/15 shadow-lg shadow-primary/20 ring-1 ring-primary-light'
                        : selectedCodes.length >= 3
                        ? 'border-border/60 bg-background/30 opacity-60'
                        : 'border-border bg-background-elevated/60 hover:border-border-hover hover:bg-background-elevated'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="h-3.5 w-3.5 rounded-full shrink-0"
                        style={{ backgroundColor: sub.color || '#8B5CF6' }}
                      />
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-black text-white">{sub.code}</span>
                          <span className="text-xs text-slate-300 font-medium truncate max-w-[170px]">
                            • {sub.name}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 text-[11px] text-slate-400 mt-0.5">
                          <BookOpen className="h-3 w-3 text-slate-500" />
                          <span>{subNotebooksCount} cadernos no acervo</span>
                          {subNotebooksCount < 5 && (
                            <span className="text-amber-400 text-[10px] font-bold">
                              (mín. sugerido 5)
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div
                      className={`flex h-6 w-6 items-center justify-center rounded-lg border transition shrink-0 ${
                        isSelected
                          ? 'border-primary bg-primary text-white shadow-sm'
                          : 'border-border bg-background/50 text-transparent'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5 stroke-[3]" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Rodapé e Ações */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-border/60 pt-4">
          <p className="text-[11px] text-slate-400 text-center sm:text-left">
            {selectedCodes.length === 3
              ? (isResetMode ? '✓ 3 matérias selecionadas para reiniciar o Ciclo Contínuo.' : '✓ 3 matérias prontas para gerar o Ciclo Contínuo!')
              : (isResetMode ? 'Selecione exatamente 3 matérias para reiniciar o ciclo.' : 'Selecione exatamente 3 matérias para habilitar a geração.')}
          </p>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-none rounded-xl border border-border px-4 py-2.5 text-xs font-bold text-slate-300 hover:bg-background-elevated transition"
            >
              Cancelar
            </button>

            <button
              type="button"
              disabled={selectedCodes.length !== 3}
              onClick={handleConfirm}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-xs font-black text-white shadow-lg transition hover:brightness-110 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed ${
                isResetMode
                  ? 'bg-gradient-to-r from-amber-600 to-orange-600 shadow-amber-600/30'
                  : 'bg-gradient-to-r from-primary to-indigo-600 shadow-primary/30'
              }`}
            >
              {isResetMode ? (
                <>
                  <RotateCcw className="h-4 w-4" />
                  <span>Confirmar e Reiniciar Ciclo Contínuo</span>
                </>
              ) : (
                <>
                  <span>Gerar Ciclo Contínuo</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
