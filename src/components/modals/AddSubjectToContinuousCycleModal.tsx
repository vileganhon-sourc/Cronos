'use client';

import React, { useState, useMemo } from 'react';
import { CatalogSubject } from '@/context/StudyContext';
import { Plus, Check, X, Shield, Clock, BookOpen, Layers } from 'lucide-react';

interface AddSubjectToContinuousCycleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddSubject: (subjectCode: string, blocksCount: number) => void;
  catalogSubjects: CatalogSubject[];
  activeSubjectCodes: string[];
  maxAllowed: number;
}

export const AddSubjectToContinuousCycleModal: React.FC<AddSubjectToContinuousCycleModalProps> = ({
  isOpen,
  onClose,
  onAddSubject,
  catalogSubjects,
  activeSubjectCodes,
  maxAllowed,
}) => {
  const [selectedCode, setSelectedCode] = useState<string>('');
  const [selectedBlocks, setSelectedBlocks] = useState<number>(4);

  const availableSubjects = useMemo(() => {
    const activeUpper = activeSubjectCodes.map((c) => c.toUpperCase());
    return catalogSubjects.filter((s) => !activeUpper.includes(s.code.toUpperCase()));
  }, [catalogSubjects, activeSubjectCodes]);

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (!selectedCode) return;
    onAddSubject(selectedCode, selectedBlocks);
    setSelectedCode('');
    onClose();
  };

  const selectedSub = catalogSubjects.find((s) => s.code === selectedCode);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl rounded-3xl border border-border bg-background-card p-5 sm:p-7 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
        {/* Cabeçalho do Modal */}
        <div className="flex items-start justify-between border-b border-border/60 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400 ring-1 ring-emerald-500/40 shrink-0">
              <Plus className="h-6 w-6 text-emerald-400" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-white tracking-wide">
                Adicionar Matéria ao Ciclo Contínuo
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Vaga liberada com base no seu desempenho ({activeSubjectCodes.length}/{maxAllowed} ativas).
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

        {/* Banner Pedagógico do Método */}
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
            <Shield className="h-4 w-4" />
            <span>Progressão por Desempenho</span>
          </div>
          <p className="text-xs text-slate-200 leading-relaxed">
            Abençoado, seu desempenho consistente no TEC Concursos habilitou a expansão da sua esteira de estudos. Escolha a próxima disciplina prioritária para ingressar na fila contínua.
          </p>
        </div>

        {/* Seleção da Disciplina Disponível */}
        {availableSubjects.length === 0 ? (
          <div className="py-8 text-center text-sm text-slate-400 space-y-2">
            <BookOpen className="h-8 w-8 text-slate-500 mx-auto" />
            <p>Todas as matérias do seu catálogo já estão na fila do Ciclo Contínuo!</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-2">
                Escolha a disciplina do catálogo:
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-56 overflow-y-auto pr-1">
                {availableSubjects.map((sub) => {
                  const isSelected = selectedCode === sub.code;
                  return (
                    <button
                      key={sub.code}
                      type="button"
                      onClick={() => setSelectedCode(sub.code)}
                      className={`flex items-center justify-between p-3 rounded-2xl border text-left transition active:scale-98 ${
                        isSelected
                          ? 'border-emerald-500 bg-emerald-500/15 shadow-md shadow-emerald-500/20 ring-1 ring-emerald-400'
                          : 'border-border/80 bg-background/50 hover:border-border-hover hover:bg-background-elevated/60'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="h-3 w-3 rounded-full shrink-0 shadow-sm"
                          style={{ backgroundColor: sub.color }}
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-white truncate">
                            {sub.name}
                          </p>
                          <p className="text-[10px] text-slate-400 truncate">
                            {sub.group}
                          </p>
                        </div>
                      </div>
                      {isSelected && (
                        <div className="h-5 w-5 rounded-full bg-emerald-500 flex items-center justify-center shrink-0">
                          <Check className="h-3 w-3 text-white stroke-[3]" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Duração e Quantidade de Blocos */}
            <div className="rounded-2xl border border-border bg-background/40 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-primary-light" />
                  <span>Carga de Estudo na Fila:</span>
                </span>
                <span className="text-xs font-mono font-bold text-emerald-400">
                  {selectedBlocks * 15} minutos ({selectedBlocks} blocos de 15m)
                </span>
              </div>
              <div className="flex items-center gap-2">
                {[2, 3, 4, 6, 8].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setSelectedBlocks(num)}
                    className={`flex-1 py-1.5 rounded-xl text-xs font-bold font-mono transition border ${
                      selectedBlocks === num
                        ? 'bg-primary text-white border-primary shadow-sm shadow-primary/30'
                        : 'bg-background-elevated text-slate-400 border-border hover:text-white'
                    }`}
                  >
                    {num} bl ({num * 15}m)
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Rodapé e Ações */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-border/60">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-border text-xs font-bold text-slate-400 hover:text-white hover:bg-background-elevated transition"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={!selectedCode}
            onClick={handleConfirm}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-emerald-600/30 transition hover:brightness-110 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed disabled:pointer-events-none"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            <span>Adicionar à Fila Contínua</span>
          </button>
        </div>
      </div>
    </div>
  );
};
