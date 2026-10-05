/**
 * Sintetizador de áudio harmônico usando a Web Audio API nativa.
 * Garante alertas sonoros nítidos sem dependência de arquivos mp3 externos
 * e desbloqueia o AudioContext nas interações do usuário.
 */

class SoundEffects {
  private ctx: AudioContext | null = null;
  private pendingSound: 'block' | 'subject' | 'cycle' | null = null;

  public init(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private async withContext(fn: (ctx: AudioContext) => void) {
    const ctx = this.init();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch (e) {
        console.warn('AudioContext resume falhou:', e);
      }
    }

    try {
      fn(ctx);
    } catch (e) {
      console.warn('Erro ao reproduzir efeito sonoro:', e);
    }
  }

  /**
   * Som de teste rápido ao ligar o áudio no Navbar (confirmação auditiva imediata).
   */
  playTestSound() {
    this.withContext((ctx) => {
      const now = ctx.currentTime;
      const notes = [
        { freq: 523.25, start: now, duration: 0.12 }, // C5
        { freq: 783.99, start: now + 0.1, duration: 0.28 }, // G5
      ];

      notes.forEach(({ freq, start, duration }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);

        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.4, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(start);
        osc.stop(start + duration);
      });
    });
  }

  /**
   * Alerta harmônico de término de bloco de estudo (sino zen tibetano suave).
   */
  playBlockComplete() {
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
      this.pendingSound = 'block';
    }
    this.withContext((ctx) => {
      const now = ctx.currentTime;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc1.type = 'sine';
      osc2.type = 'triangle';

      // Frequências harmônicas da nota Mi (E5 ~ 659.25Hz e Si B5 ~ 987.77Hz)
      osc1.frequency.setValueAtTime(659.25, now);
      osc2.frequency.setValueAtTime(987.77, now);

      // Volume equilibrado (0.5) com fade-in rápido e decaimento suave de 2.5s
      gainNode.gain.setValueAtTime(0.001, now);
      gainNode.gain.linearRampToValueAtTime(0.5, now + 0.04);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 2.5);

      osc1.connect(gainNode);
      osc2.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 2.5);
      osc2.stop(now + 2.5);
    });
  }

  /**
   * Alerta sonoro harmônico ao concluir todos os blocos de uma matéria (arpeggio ascendente animador).
   */
  playSubjectComplete() {
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
      this.pendingSound = 'subject';
    }
    this.withContext((ctx) => {
      const now = ctx.currentTime;
      // Arpeggio harmônico: Sol4 (392Hz), Dó5 (523.25Hz), Mi5 (659.25Hz)
      const notes = [
        { freq: 392.0, start: now, duration: 0.18 },
        { freq: 523.25, start: now + 0.14, duration: 0.22 },
        { freq: 659.25, start: now + 0.3, duration: 1.6 },
      ];

      notes.forEach(({ freq, start, duration }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);

        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.45, start + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(start);
        osc.stop(start + duration);
      });
    });
  }

  /**
   * Toque de celebração ao concluir o ciclo completo (acorde triunfal maior).
   */
  playCycleVictory() {
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
      this.pendingSound = 'cycle';
    }
    this.withContext((ctx) => {
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
      notes.forEach((freq, idx) => {
        const now = ctx.currentTime + idx * 0.12;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.45, now + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + 1.8);
      });
    });
  }

  /**
   * Executa som pendente ao retornar para primeiro plano
   */
  checkPending() {
    if (this.pendingSound) {
      const pending = this.pendingSound;
      this.pendingSound = null;
      if (pending === 'block') this.playBlockComplete();
      else if (pending === 'subject') this.playSubjectComplete();
      else if (pending === 'cycle') this.playCycleVictory();
    }
  }
}

export const soundEffects = new SoundEffects();

/**
 * Vibração tátil no celular (se suportado pelo navegador)
 */
export const triggerVibration = (pattern: number | number[] = [400, 200, 400, 200, 600]) => {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(pattern);
    } catch {}
  }
};

/**
 * Solicita permissão para notificações web no celular / navegador
 */
export const requestNotificationPermission = async () => {
  if (typeof window !== 'undefined' && 'Notification' in window) {
    if (Notification.permission === 'default') {
      try {
        await Notification.requestPermission();
      } catch {}
    }
  }
};

/**
 * Envia notificação de sistema para alertar o usuário mesmo com outro app aberto
 */
export const sendTimerNotification = (title: string, body: string) => {
  if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
    try {
      const options: NotificationOptions = {
        body,
        icon: '/icon.png',
        badge: '/icon-192.png',
        tag: 'cronos-study-timer',
        silent: false,
      };
      new Notification(title, options);
    } catch {}
  }
};

// Desbloqueia o AudioContext no primeiro clique/toque na página e sincroniza retorno de tela
if (typeof window !== 'undefined') {
  const unlock = () => {
    soundEffects.init();
    window.removeEventListener('click', unlock);
    window.removeEventListener('keydown', unlock);
    window.removeEventListener('touchstart', unlock);
  };
  window.addEventListener('click', unlock, { once: true, passive: true });
  window.addEventListener('keydown', unlock, { once: true, passive: true });
  window.addEventListener('touchstart', unlock, { once: true, passive: true });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      soundEffects.init();
      soundEffects.checkPending();
    }
  });
}

