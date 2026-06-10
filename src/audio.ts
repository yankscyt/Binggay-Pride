/**
 * Retro-style game show audio synthesizer using the native browser Web Audio API. Handles
 * dynamically created oscillators for offline-friendly, responsive, and robust audio triggers.
 */

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    // Fallback for Webkit
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export function playMarkSound(enabled: boolean): void {
  if (!enabled) return;
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    // Dual-toned game show chime bell (Major 3rd interval: C5 and E5)
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    const gain2 = ctx.createGain();

    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(523.25, now); // C5
    // Add subtle rising chirp logic
    osc1.frequency.exponentialRampToValueAtTime(587.33, now + 0.05); // Rise to D5

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(659.25, now); // E5
    osc2.frequency.exponentialRampToValueAtTime(783.99, now + 0.08); // Rise to G5

    gain1.gain.setValueAtTime(0.12, now);
    gain1.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

    gain2.gain.setValueAtTime(0.08, now);
    gain2.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

    osc1.connect(gain1);
    osc2.connect(gain2);

    gain1.connect(ctx.destination);
    gain2.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);

    osc1.stop(now + 0.4);
    osc2.stop(now + 0.5);
  } catch (error) {
    console.error('Failed to play mark sound:', error);
  }
}

export function playUnmarkSound(enabled: boolean): void {
  if (!enabled) return;
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    // Descending slide sound (indicating removal)
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(293.66, now); // D4
    osc.frequency.linearRampToValueAtTime(146.83, now + 0.15); // Down to D3

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.16);
  } catch (error) {
    console.error('Failed to play unmark sound:', error);
  }
}

export function playResetSound(enabled: boolean): void {
  if (!enabled) return;
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    // A fast ascending game show scale (C Major arpeggio sweep)
    const pitches = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50]; // C4, E4, G4, C5, E5, G5, C6
    
    pitches.forEach((freq, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const noteDelay = index * 0.05; // 50ms gaps
      const noteStart = now + noteDelay;

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, noteStart);
      
      gain.gain.setValueAtTime(0.06, noteStart);
      gain.gain.exponentialRampToValueAtTime(0.0001, noteStart + 0.2);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(noteStart);
      osc.stop(noteStart + 0.22);
    });
  } catch (error) {
    console.error('Failed to play reset sound:', error);
  }
}

export function playTriggerWarningSound(enabled: boolean): void {
  if (!enabled) return;
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    // A split frequency discordant alert chord
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.frequency.setValueAtTime(349.23, now); // F4
    osc2.frequency.setValueAtTime(369.99, now); // F#4 (dissonant semitone)

    osc1.type = 'sawtooth';
    osc2.type = 'sawtooth';

    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);

    osc1.stop(now + 0.25);
    osc2.stop(now + 0.25);
  } catch (error) {
    console.error('Failed to play warning sound:', error);
  }
}
