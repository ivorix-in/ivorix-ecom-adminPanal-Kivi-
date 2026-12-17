let context: AudioContext | null = null;

/** The first note, then a higher one right after it: a short, friendly "ding-ding". */
const NOTES = [
  { frequency: 659.25, delay: 0 },
  { frequency: 987.77, delay: 0.09 },
] as const;

const PEAK_VOLUME = 0.09;
const NOTE_LENGTH_S = 0.4;

/**
 * Plays a short, soft chime for a message that just appeared. Made with the browser's audio engine,
 * so there is no sound file. It does nothing where audio is missing or the browser has not allowed
 * sound yet; a missing sound must never break the screen.
 */
export function playNotificationSound(): void {
  try {
    context ??= new AudioContext();
    const audio = context;
    if (audio.state === 'suspended') void audio.resume();

    const now = audio.currentTime + 0.01;
    for (const { frequency, delay } of NOTES) {
      const start = now + delay;
      const tone = audio.createOscillator();
      const volume = audio.createGain();
      tone.type = 'sine';
      tone.frequency.value = frequency;
      volume.gain.setValueAtTime(0.0001, start);
      volume.gain.exponentialRampToValueAtTime(PEAK_VOLUME, start + 0.015);
      volume.gain.exponentialRampToValueAtTime(0.0001, start + NOTE_LENGTH_S);
      tone.connect(volume).connect(audio.destination);
      tone.start(start);
      tone.stop(start + NOTE_LENGTH_S + 0.05);
    }
  } catch {
    // No audio support, or sound is blocked: stay silent.
  }
}
