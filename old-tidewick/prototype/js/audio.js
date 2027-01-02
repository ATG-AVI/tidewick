'use strict';
// Synthesised in the browser: no audio files. Starts only after the player turns it on.
const Sound = {
  music: false, sound: false, vol: { music: .6, sound: .7 },
  init() {
    if (this.ac) return this.ac.resume(); const ac = this.ac = new AudioContext(), bus = () => { const n = ac.createGain(); n.gain.value = 0; n.connect(ac.destination); return n; }; this.mb = bus(); this.sb = bus();
    const b = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) d[i] = l = l * .97 + (Math.random() * 2 - 1) * .06;
    const src = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain(); src.buffer = b; src.loop = true; f.type = 'lowpass'; f.frequency.value = 700; v.gain.value = .5; lfo.frequency.value = .11; lg.gain.value = .32; lfo.connect(lg).connect(v.gain); src.connect(f).connect(v).connect(this.sb); src.start(); lfo.start();
    this.next = ac.currentTime + .1; this.step = 0; setInterval(() => this.tick(), 200);
  },
  note(f, t, v, len, bus) { const ac = this.ac; for (const [m, k] of [[1, 1], [3.01, .18]]) { const o = ac.createOscillator(), n = ac.createGain(); o.frequency.value = f * m; n.gain.setValueAtTime(0, t); n.gain.linearRampToValueAtTime(v * k, t + .008); n.gain.exponentialRampToValueAtTime(.0001, t + len / m ** .5); o.connect(n).connect(bus); o.start(t); o.stop(t + len); } },
  tick() {
    const ac = this.ac; if (this.next < ac.currentTime) this.next = ac.currentTime + .05; if (!this.music) return;
    const chords = [[0, 4, 7, 9], [-3, 0, 4, 7], [5, 9, 12, 7], [7, 2, 11, 14]], hz = n => 261.63 * 2 ** (n / 12);
    while (this.next < ac.currentTime + .5) { const s = this.step++, c = chords[(s >> 3) % 4]; if (s % 8 === 0) this.note(hz(c[0] - 12), this.next, .2, 2.4, this.mb); if (s % 2 === 0 || Math.random() < .35) this.note(hz(c[(s * 3 + (s >> 4)) % 4] + (Math.random() < .3 ? 12 : 0)), this.next, .11, 1.3, this.mb); this.next += .31; }
  },
  apply() { if (this.music || this.sound) this.init(); if (!this.ac) return; const t = this.ac.currentTime; this.mb.gain.setTargetAtTime(this.music ? this.vol.music : 0, t, .15); this.sb.gain.setTargetAtTime(this.sound ? this.vol.sound : 0, t, .15); },
  blip(n = 0) { if (this.ac && this.sound) this.note(523 * 2 ** (n / 12), this.ac.currentTime, .16, .25, this.sb); },
};
