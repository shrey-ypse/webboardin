let audioCtx = null;

const getAudioContext = () => {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioCtx;
};

const playSound = (frequency, type, duration) => {
  // Check settings from localStorage directly for non-react access
  const settingsRaw = localStorage.getItem('vibe_vault_settings');
  const settings = settingsRaw ? JSON.parse(settingsRaw) : { sfx: true };
  
  if (!settings.sfx) return;

  try {
    const ctx = getAudioContext();
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
    
    gainNode.gain.setValueAtTime(0.1, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.start();
    oscillator.stop(ctx.currentTime + duration);
    
    // Resume context if suspended (browser policy)
    if (ctx.state === 'suspended') {
      ctx.resume();
    }
  } catch (e) {
    console.warn('Audio failed to play', e);
  }
};

export const sounds = {
  tick: () => playSound(440, 'sine', 0.1),
  tap: () => playSound(600, 'sine', 0.05),
  reveal: () => playSound(880, 'sine', 0.3),
  success: () => {
    playSound(523.25, 'sine', 0.1);
    setTimeout(() => playSound(659.25, 'sine', 0.1), 100);
    setTimeout(() => playSound(783.99, 'sine', 0.2), 200);
  },
  click: () => playSound(600, 'sine', 0.05)
};
