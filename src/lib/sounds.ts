// Web Audio ilə sintez olunmuş eşitmə çaşdırıcıları (fayl tələb etmir)

function noiseBuffer(ctx: AudioContext) {
  const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}

/** Səsi çalır və master gain qaytarır (dayandırmaq üçün). */
export function playDistractorSound(ctx: AudioContext, id: string, durMs: number): GainNode {
  const now = ctx.currentTime;
  const dur = Math.min(durMs / 1000, 15);
  const master = ctx.createGain();
  master.gain.value = 0.22;
  master.connect(ctx.destination);

  const osc = (type: OscillatorType, freq: number) => {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = freq;
    return o;
  };
  const noise = () => {
    const n = ctx.createBufferSource();
    n.buffer = noiseBuffer(ctx);
    n.loop = true;
    return n;
  };

  switch (id) {
    case "gong": {
      for (const f of [110, 165, 233, 330]) {
        const o = osc("sine", f);
        const g = ctx.createGain();
        g.gain.setValueAtTime(f === 110 ? 0.7 : 0.25, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + dur * 0.95);
        o.connect(g).connect(master);
        o.start(now);
        o.stop(now + dur);
      }
      break;
    }
    case "bowling": {
      const n = noise();
      const f = ctx.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.value = 260;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(1, now + dur * 0.5);
      g.gain.linearRampToValueAtTime(0.7, now + dur * 0.78);
      g.gain.linearRampToValueAtTime(0.0001, now + dur);
      n.connect(f).connect(g).connect(master);
      n.start(now);
      n.stop(now + dur);
      // pin səsi
      const hit = noise();
      const hf = ctx.createBiquadFilter();
      hf.type = "highpass";
      hf.frequency.value = 1800;
      const hg = ctx.createGain();
      hg.gain.setValueAtTime(0.0001, now + dur * 0.8);
      hg.gain.linearRampToValueAtTime(0.8, now + dur * 0.82);
      hg.gain.exponentialRampToValueAtTime(0.001, now + dur);
      hit.connect(hf).connect(hg).connect(master);
      hit.start(now);
      hit.stop(now + dur);
      break;
    }
    case "birds": {
      for (let t = 0.2; t < dur - 0.3; t += 0.35 + Math.random() * 0.3) {
        const o = osc("sine", 2200);
        const g = ctx.createGain();
        const base = 1800 + Math.random() * 1600;
        o.frequency.setValueAtTime(base, now + t);
        o.frequency.exponentialRampToValueAtTime(base * 1.6, now + t + 0.12);
        o.frequency.exponentialRampToValueAtTime(base * 1.1, now + t + 0.22);
        g.gain.setValueAtTime(0.0001, now + t);
        g.gain.linearRampToValueAtTime(0.6, now + t + 0.04);
        g.gain.linearRampToValueAtTime(0.0001, now + t + 0.24);
        o.connect(g).connect(master);
        o.start(now + t);
        o.stop(now + t + 0.26);
      }
      break;
    }
    case "warrior":
    case "saber": {
      const o = osc("sawtooth", id === "saber" ? 140 : 95);
      const lfo = osc("sine", 6);
      const lg = ctx.createGain();
      lg.gain.value = 10;
      lfo.connect(lg).connect(o.frequency);
      const f = ctx.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.value = 700;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.7, now + 0.3);
      g.gain.setValueAtTime(0.7, now + dur - 0.4);
      g.gain.linearRampToValueAtTime(0.0001, now + dur);
      o.connect(f).connect(g).connect(master);
      o.start(now);
      lfo.start(now);
      o.stop(now + dur);
      lfo.stop(now + dur);
      // yellənmə səsləri
      for (let t = 1; t < dur - 0.6; t += 1.6) {
        const s = osc("sawtooth", 150);
        s.frequency.setValueAtTime(150, now + t);
        s.frequency.exponentialRampToValueAtTime(420, now + t + 0.25);
        s.frequency.exponentialRampToValueAtTime(130, now + t + 0.55);
        const sg = ctx.createGain();
        sg.gain.setValueAtTime(0.0001, now + t);
        sg.gain.linearRampToValueAtTime(0.5, now + t + 0.2);
        sg.gain.linearRampToValueAtTime(0.0001, now + t + 0.6);
        s.connect(f).connect(sg).connect(master);
        s.start(now + t);
        s.stop(now + t + 0.62);
      }
      break;
    }
    case "plane": {
      const n = noise();
      const f = ctx.createBiquadFilter();
      f.type = "bandpass";
      f.Q.value = 1.2;
      f.frequency.setValueAtTime(250, now);
      f.frequency.linearRampToValueAtTime(900, now + dur * 0.5);
      f.frequency.linearRampToValueAtTime(220, now + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(1.2, now + dur * 0.5);
      g.gain.linearRampToValueAtTime(0.0001, now + dur);
      n.connect(f).connect(g).connect(master);
      n.start(now);
      n.stop(now + dur);
      break;
    }
    case "dog": {
      for (let t = 0.1; t < dur - 0.4; t += 0.55) {
        const o = osc("sawtooth", 320);
        o.frequency.setValueAtTime(380, now + t);
        o.frequency.exponentialRampToValueAtTime(170, now + t + 0.16);
        const f = ctx.createBiquadFilter();
        f.type = "bandpass";
        f.frequency.value = 900;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, now + t);
        g.gain.linearRampToValueAtTime(0.9, now + t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, now + t + 0.2);
        o.connect(f).connect(g).connect(master);
        o.start(now + t);
        o.stop(now + t + 0.22);
      }
      break;
    }
    default: {
      // car — avtomobil siqnalı
      for (let t = 0.1; t < dur - 0.5; t += 1.1) {
        for (const fr of [420, 530]) {
          const o = osc("square", fr);
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.0001, now + t);
          g.gain.linearRampToValueAtTime(0.35, now + t + 0.02);
          g.gain.setValueAtTime(0.35, now + t + 0.42);
          g.gain.linearRampToValueAtTime(0.0001, now + t + 0.5);
          o.connect(g).connect(master);
          o.start(now + t);
          o.stop(now + t + 0.52);
        }
      }
    }
  }
  return master;
}

export function beep(ctx: AudioContext) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = "sine";
  o.frequency.value = 660;
  g.gain.setValueAtTime(0.0001, ctx.currentTime);
  g.gain.linearRampToValueAtTime(0.25, ctx.currentTime + 0.03);
  g.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.5);
  o.connect(g).connect(ctx.destination);
  o.start();
  o.stop(ctx.currentTime + 0.55);
}
