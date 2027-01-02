/** A soft two-note chime for a press: it goes up, like "done". Made in the page, so nothing is downloaded. The audio context starts on the first press, as browsers require. */
let audio: AudioContext | null = null;

export function chime(pitch = 520): void {
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') void audio.resume();
    const at = audio.currentTime;
    for (const [f, wait] of [[pitch, 0], [pitch * 1.5, 0.09]]) {
      const osc = audio.createOscillator(), gain = audio.createGain(), t = at + wait;
      osc.type = 'triangle';
      osc.frequency.value = f;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.16, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
      osc.connect(gain).connect(audio.destination);
      osc.start(t);
      osc.stop(t + 0.27);
    }
  } catch { /* no audio here: the page works without it */ }
}
