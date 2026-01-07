
export const playSound = (type: 'correct' | 'incorrect' | 'win' | 'loss' | 'ui') => {
  const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
  if (!AudioContext) return;

  const ctx = new AudioContext();
  
  const createOscillator = (freq: number, type: OscillatorType, startTime: number, duration: number, startGain: number) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    gain.gain.setValueAtTime(startGain, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration);
  };

  const now = ctx.currentTime;

  switch (type) {
    case 'correct':
      createOscillator(880, 'sine', now, 0.2, 0.1);
      createOscillator(1320, 'sine', now + 0.05, 0.15, 0.05);
      break;
    case 'incorrect':
      createOscillator(120, 'sawtooth', now, 0.25, 0.15);
      createOscillator(100, 'square', now, 0.2, 0.1);
      break;
    case 'win':
      [523.25, 659.25, 783.99, 1046.50].forEach((freq, i) => {
        createOscillator(freq, 'triangle', now + i * 0.1, 0.6, 0.1);
      });
      break;
    case 'loss':
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(80, now);
      osc.frequency.linearRampToValueAtTime(30, now + 1.5);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.linearRampToValueAtTime(0, now + 1.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 1.5);
      break;
    case 'ui':
      // Short, pleasant click for UI interactions
      createOscillator(440, 'sine', now, 0.1, 0.05);
      createOscillator(660, 'sine', now + 0.02, 0.08, 0.03);
      break;
  }
};
