let audioContext = null;
let enabled = true;

const NOTES = {
  jump: 440,
  interact: 620,
  construct: 820,
  confirm: 700,
};

export function isAudioSupported() {
  return typeof window !== "undefined" && typeof window.AudioContext === "function";
}

export function setAudioEnabled(value) {
  enabled = Boolean(value);
}

export function playFeedback(kind = "confirm") {
  if (!enabled || !isAudioSupported()) return;

  audioContext ??= new window.AudioContext();
  if (audioContext.state !== "running") return;

  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const start = audioContext.currentTime;
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(NOTES[kind] ?? NOTES.confirm, start);
  gain.gain.setValueAtTime(0.035, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + 0.075);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(start);
  oscillator.stop(start + 0.08);
}
