let audioContext: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioContext) {
    audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioContext.state === 'suspended') {
    audioContext.resume();
  }
  return audioContext;
}

export function playDrumBeat(time: number = 0): void {
  const ctx = getAudioContext();
  const startTime = ctx.currentTime + time;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const osc2 = ctx.createOscillator();
  const gain2 = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(150, startTime);
  osc.frequency.exponentialRampToValueAtTime(40, startTime + 0.12);

  gain.gain.setValueAtTime(0, startTime);
  gain.gain.linearRampToValueAtTime(1.0, startTime + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.2);

  osc2.type = 'triangle';
  osc2.frequency.setValueAtTime(200, startTime);
  osc2.frequency.exponentialRampToValueAtTime(50, startTime + 0.08);

  gain2.gain.setValueAtTime(0, startTime);
  gain2.gain.linearRampToValueAtTime(0.3, startTime + 0.003);
  gain2.gain.exponentialRampToValueAtTime(0.001, startTime + 0.1);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc2.connect(gain2);
  gain2.connect(ctx.destination);

  osc.start(startTime);
  osc.stop(startTime + 0.25);
  osc2.start(startTime);
  osc2.stop(startTime + 0.15);
}

export function playClick(time: number = 0): void {
  const ctx = getAudioContext();
  const startTime = ctx.currentTime + time;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'square';
  osc.frequency.setValueAtTime(800, startTime);

  gain.gain.setValueAtTime(0, startTime);
  gain.gain.linearRampToValueAtTime(0.15, startTime + 0.001);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.03);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(startTime);
  osc.stop(startTime + 0.05);
}

export function resumeAudioContext(): void {
  if (audioContext && audioContext.state === 'suspended') {
    audioContext.resume();
  }
}

export { getAudioContext };
