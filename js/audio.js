// Grounded organic WebAudio foley: paper fold rustle, flick-whoosh throw,
// velocity-mapped air rush, soft desk/grass landing slide, calm harmonic chimes.
export class Sound {
  constructor() { this.ctx = null; this.vol = 0.65; this.muted = false; }

  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const c = this.ctx = new AC();
    this.master = c.createGain();
    this.master.connect(c.destination);
    this.apply();

    // Soft filtered pink-ish noise buffer
    const len = c.sampleRate * 2;
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + w * 0.029;
      b1 = 0.985 * b1 + w * 0.032;
      b2 = 0.950 * b2 + w * 0.048;
      d[i] = (b0 + b1 + b2 + w * 0.18) * 0.48;
    }
    this.noiseBuf = buf;

    // Continuous velocity-mapped airflow
    const src = c.createBufferSource();
    src.buffer = buf; src.loop = true;
    this.windF = c.createBiquadFilter();
    this.windF.type = 'bandpass';
    this.windF.frequency.value = 380;
    this.windF.Q.value = 0.7;
    this.windG = c.createGain();
    this.windG.gain.value = 0;
    src.connect(this.windF);
    this.windF.connect(this.windG);
    this.windG.connect(this.master);
    src.start();

    // Delicate warm draft hum (filtered soft noise swell, no sci-fi sine)
    const tSrc = c.createBufferSource();
    tSrc.buffer = buf; tSrc.loop = true;
    this.thF = c.createBiquadFilter();
    this.thF.type = 'bandpass';
    this.thF.frequency.value = 950;
    this.thF.Q.value = 1.4;
    this.thG = c.createGain();
    this.thG.gain.value = 0;
    tSrc.connect(this.thF);
    this.thF.connect(this.thG);
    this.thG.connect(this.master);
    tSrc.start();
  }

  apply() {
    if (this.master) this.master.gain.value = this.muted ? 0 : this.vol * 0.85;
  }

  set(vol, muted) {
    this.vol = vol; this.muted = muted; this.apply();
  }

  wind(speed, active) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const v = active ? Math.min(1, speed / 16) : 0;
    this.windG.gain.setTargetAtTime(v * 0.24, t, 0.14);
    this.windF.frequency.setTargetAtTime(240 + v * 1100, t, 0.14);
  }

  thermal(on) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.thG.gain.setTargetAtTime(on ? 0.09 : 0, t, 0.35);
    this.thF.frequency.setTargetAtTime(on ? 1150 : 720, t, 0.45);
  }

  burst({ f = 1400, q = 0.8, dur = 0.26, gain = 0.28, type = 'bandpass', sweep = 0 }) {
    if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime;
    const s = c.createBufferSource();
    s.buffer = this.noiseBuf; s.loop = true;
    const fl = c.createBiquadFilter();
    fl.type = type;
    fl.frequency.setValueAtTime(f, t);
    if (sweep) fl.frequency.exponentialRampToValueAtTime(Math.max(80, f + sweep), t + dur);
    fl.Q.value = q;
    const g = c.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    s.connect(fl); fl.connect(g); g.connect(this.master);
    s.start(t, Math.random()); s.stop(t + dur + 0.06);
  }

  tone(freq, { dur = 0.65, type = 'sine', gain = 0.09, delay = 0 } = {}) {
    if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime + delay;
    const o = c.createOscillator();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    const g = c.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0004, t + dur);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + dur + 0.06);
  }

  click() { this.burst({ f: 2200, q: 1.8, dur: 0.04, gain: 0.09, type: 'bandpass' }); }
  fold() { this.burst({ f: 3400, q: 0.7, dur: 0.22, gain: 0.16, type: 'highpass', sweep: -800 }); }
  charge() { /* quiet focus, no arcade charging beep */ }
  throwSfx() {
    this.burst({ f: 800, q: 0.6, dur: 0.36, gain: 0.32, sweep: 1900 });
    this.burst({ f: 2800, q: 1.1, dur: 0.11, gain: 0.14, type: 'highpass' });
  }
  draft() { this.tone(392, { dur: 0.85, gain: 0.045 }); }
  land() {
    // soft paper slide
    this.burst({ f: 2100, q: 0.6, dur: 0.28, gain: 0.2, type: 'highpass', sweep: -900 });
  }
  crash() {
    // muted paper nose crumple / gentle thud
    this.burst({ f: 420, q: 0.6, dur: 0.24, gain: 0.32, type: 'lowpass' });
    this.burst({ f: 2400, q: 0.8, dur: 0.14, gain: 0.15, type: 'highpass' });
  }
  splash() {
    this.burst({ f: 1100, q: 0.5, dur: 0.55, gain: 0.26, sweep: -700 });
  }
  goal() {
    [440, 554.37, 659.25].forEach((f, i) => this.tone(f, { dur: 1.0, gain: 0.065, delay: i * 0.09 }));
  }
  record() {
    [523.25, 659.25, 783.99].forEach((f, i) => this.tone(f, { dur: 1.1, gain: 0.06, delay: i * 0.1 }));
  }
}
