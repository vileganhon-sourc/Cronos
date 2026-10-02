'use client';

import React, { useState, useEffect } from 'react';
import { Clock, Sparkles } from 'lucide-react';

export function LaunchScreen() {
  const [visible, setVisible] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Exibe apenas na primeira abertura da sessão de navegação
    try {
      const alreadySeen = sessionStorage.getItem('cronos_launch_screen_seen');
      if (alreadySeen) return;
    } catch {}

    setVisible(true);

    // Anima a barra de progresso de 0 a 100%
    const progressTimer = setTimeout(() => {
      setProgress(100);
    }, 100);

    // Inicia o fade-out após 1.4s
    const fadeTimer = setTimeout(() => {
      setFadeOut(true);
    }, 1450);

    // Remove do DOM após 1.85s e grava no sessionStorage
    const hideTimer = setTimeout(() => {
      setVisible(false);
      try {
        sessionStorage.setItem('cronos_launch_screen_seen', 'true');
      } catch {}
    }, 1850);

    return () => {
      clearTimeout(progressTimer);
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  const handleSkip = () => {
    setFadeOut(true);
    setTimeout(() => {
      setVisible(false);
      try {
        sessionStorage.setItem('cronos_launch_screen_seen', 'true');
      } catch {}
    }, 200);
  };

  return (
    <div
      onClick={handleSkip}
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#0B0914] cursor-pointer select-none transition-all duration-500 ease-out ${
        fadeOut ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
      }`}
      title="Clique para avançar"
    >
      {/* Luzes de Fundo Ambientais em Neon */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] sm:w-[480px] h-[340px] sm:h-[480px] bg-primary/25 rounded-full blur-[100px] animate-pulse" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[220px] sm:w-[320px] h-[220px] sm:h-[320px] bg-emerald-500/15 rounded-full blur-[80px]" />
      </div>

      <div className="relative flex flex-col items-center z-10 px-6">
        {/* Anéis Giratórios e Ícone Central */}
        <div className="relative flex items-center justify-center mb-6">
          {/* Anel Externo Giratório */}
          <div className="absolute w-24 h-24 sm:w-28 sm:h-28 rounded-full border border-primary/30 border-t-primary-light border-r-emerald-400 animate-spin" style={{ animationDuration: '3s' }} />

          {/* Anel Pulsante de Halo Neon */}
          <div className="absolute w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-tr from-primary/30 to-emerald-500/20 blur-md animate-pulse" />

          {/* Emblema Central */}
          <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-background-card border border-border shadow-[0_0_25px_rgba(139,92,246,0.35)] flex items-center justify-center">
            <Clock className="w-8 h-8 sm:w-10 sm:h-10 text-primary-light drop-shadow-[0_0_10px_rgba(167,139,250,0.8)] animate-bounce" style={{ animationDuration: '2s' }} />
            <Sparkles className="absolute -top-1.5 -right-1.5 w-4 h-4 text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
          </div>
        </div>

        {/* Nome do Sistema em Tipografia Neon */}
        <h1 className="text-2xl sm:text-3xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-violet-300 via-primary-light to-emerald-300 drop-shadow-[0_0_15px_rgba(139,92,246,0.5)]">
          CRONOS
        </h1>

        <p className="mt-1.5 text-xs sm:text-sm font-medium text-slate-400 tracking-wide">
          Controle de Ciclos & Foco Líquido
        </p>

        {/* Barra de Energia / Carregamento Neon */}
        <div className="mt-8 w-44 sm:w-56 h-1.5 rounded-full bg-border/80 overflow-hidden p-0.5 shadow-inner">
          <div
            className="h-full rounded-full bg-gradient-to-r from-primary via-purple-400 to-emerald-400 shadow-[0_0_12px_rgba(139,92,246,0.9)] transition-all duration-1000 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        <span className="mt-3 text-[11px] font-mono font-medium text-slate-500 animate-pulse">
          Sincronizando ambiente...
        </span>
      </div>
    </div>
  );
}
