const SOUND_ALERTS_STORAGE_KEY = 'crossing_coffee_order_alerts_enabled';
export const KHMER_ORDER_ALERT_TEXT = 'បានទទួលការកុម្មង់ថ្មី';

let sharedAudioContext: AudioContext | null = null;
let cachedVoices: SpeechSynthesisVoice[] = [];

function getAudioContextConstructor(): typeof AudioContext | null {
  if (typeof window === 'undefined') return null;
  const win = window as Window & {
    AudioContext?: typeof AudioContext;
    webkitAudioContext?: typeof AudioContext;
  };
  return win.AudioContext || win.webkitAudioContext || null;
}

function getOrCreateAudioContext(): AudioContext | null {
  if (sharedAudioContext && sharedAudioContext.state !== 'closed') {
    return sharedAudioContext;
  }
  const Ctor = getAudioContextConstructor();
  if (!Ctor) return null;
  try {
    sharedAudioContext = new Ctor();
    return sharedAudioContext;
  } catch {
    return null;
  }
}

function loadSpeechVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return [];
  }
  try {
    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      cachedVoices = voices;
    }
    return cachedVoices;
  } catch {
    return [];
  }
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadSpeechVoices();
  try {
    window.speechSynthesis.addEventListener?.('voiceschanged', () => {
      loadSpeechVoices();
    });
  } catch {
    // ignore environments without event listener support
  }
}

export function getSoundAlertsEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const stored = window.localStorage.getItem(SOUND_ALERTS_STORAGE_KEY);
    if (stored === null) return true;
    return stored === 'true';
  } catch {
    return true;
  }
}

export function setSoundAlertsEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SOUND_ALERTS_STORAGE_KEY, String(enabled));
  } catch {
    // ignore storage errors
  }
}

export async function unlockOrderAudio(): Promise<boolean> {
  const ctx = getOrCreateAudioContext();
  if (ctx) {
    try {
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      // Play a near-silent tick to unlock autoplay on strict mobile/desktop browsers
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.02);
    } catch {
      // ignore resume errors
    }
  }
  // Prime speech synthesis voice discovery
  loadSpeechVoices();
  return Boolean(ctx && ctx.state === 'running');
}

export function playOrderChime(): Promise<void> {
  return new Promise((resolve) => {
    const ctx = getOrCreateAudioContext();
    if (!ctx) {
      resolve();
      return;
    }

    const runChime = () => {
      try {
        const now = ctx.currentTime;

        const playBellTone = (
          freq: number,
          startOffset: number,
          duration: number,
          peakGain: number
        ) => {
          const osc = ctx.createOscillator();
          const overtone = ctx.createOscillator();
          const gain = ctx.createGain();
          const overtoneGain = ctx.createGain();

          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + startOffset);

          // Soft harmonic shimmer for a crisp café bell tone
          overtone.type = 'triangle';
          overtone.frequency.setValueAtTime(freq * 2, now + startOffset);

          gain.gain.setValueAtTime(0.0001, now + startOffset);
          gain.gain.exponentialRampToValueAtTime(peakGain, now + startOffset + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);

          overtoneGain.gain.setValueAtTime(0.0001, now + startOffset);
          overtoneGain.gain.exponentialRampToValueAtTime(
            peakGain * 0.22,
            now + startOffset + 0.015
          );
          overtoneGain.gain.exponentialRampToValueAtTime(
            0.0001,
            now + startOffset + duration * 0.65
          );

          osc.connect(gain);
          overtone.connect(overtoneGain);
          overtoneGain.connect(gain);
          gain.connect(ctx.destination);

          osc.start(now + startOffset);
          overtone.start(now + startOffset);
          osc.stop(now + startOffset + duration + 0.05);
          overtone.stop(now + startOffset + duration + 0.05);
        };

        // Crisp two-tone bell chime: 880Hz (A5) -> 1174Hz (D6)
        playBellTone(880, 0, 0.42, 0.34);
        playBellTone(1174, 0.2, 0.62, 0.38);

        window.setTimeout(resolve, 820);
      } catch {
        resolve();
      }
    };

    if (ctx.state === 'suspended') {
      ctx
        .resume()
        .then(runChime)
        .catch(() => resolve());
    } else {
      runChime();
    }
  });
}

export function speakKhmerOrderAlert(text: string = KHMER_ORDER_ALERT_TEXT): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    const synth = window.speechSynthesis;
    synth.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    const voices = loadSpeechVoices();
    const khmerVoice =
      voices.find((v) => v.lang.toLowerCase() === 'km-kh') ||
      voices.find((v) => v.lang.toLowerCase().startsWith('km'));

    if (khmerVoice) {
      utterance.voice = khmerVoice;
      utterance.lang = khmerVoice.lang;
    } else {
      utterance.lang = 'km-KH';
    }

    utterance.rate = 0.95;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    synth.speak(utterance);
  } catch {
    // ignore speech synthesis failures on unsupported browsers
  }
}

export async function triggerOrderAlert(options?: {
  force?: boolean;
  text?: string;
}): Promise<void> {
  const shouldPlay = options?.force || getSoundAlertsEnabled();
  if (!shouldPlay) return;
  await playOrderChime();
  speakKhmerOrderAlert(options?.text || KHMER_ORDER_ALERT_TEXT);
}

export function playMessageChime(force = false): void {
  if (!force && !getSoundAlertsEnabled()) return;
  const ctx = getOrCreateAudioContext();
  if (!ctx) return;

  const runSoftTone = () => {
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.14);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.16, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.4);
    } catch {
      // ignore playback failures
    }
  };

  if (ctx.state === 'suspended') {
    ctx
      .resume()
      .then(runSoftTone)
      .catch(() => {});
  } else {
    runSoftTone();
  }
}
