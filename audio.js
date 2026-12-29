// ============================================================================
// REAL AUDIO ENGINE — Infantil 5 Años: Mundo de Profesiones
// Música MP3 real CC BY 4.0 (incompetech.com) distinta a la app de aves,
// con reverb, auto-ducking y efectos foley realistas de cada profesión.
// ============================================================================

const RealAudio = (() => {
  let ctx = null;
  let masterGain = null;
  let musicGain = null;
  let sfxGain = null;
  let reverbNode = null;
  let reverbWetGain = null;
  let noiseBuffer = null;

  let isMusicPlaying = false;
  let isDucking = false;
  let currentStyle = "ciudad";
  let schedulerTimer = null;
  let nextNoteTime = 0;
  let currentStep = 0;

  // Real royalty-free MP3 tracks (Kevin MacLeod — incompetech.com, CC BY 4.0)
  // 100% DIFFERENT tracks from the Birds app!
  const MP3_TRACKS = {
    ciudad: "./music-ciudad.mp3",   // Life of Riley
    taller: "./music-taller.mp3",   // Wallpaper
    oficios: "./music-oficios.mp3", // Local Forecast
    fiesta: "./music-fiesta.mp3"    // Jaunty Gumption
  };
  let mp3Audio = null;
  let mp3Active = false;
  let mp3VolTimer = null;

  function ensureMp3Element() {
    if (!mp3Audio) {
      mp3Audio = new Audio();
      mp3Audio.loop = true;
      mp3Audio.preload = "none";
      mp3Audio.volume = 0.36;
    }
    return mp3Audio;
  }

  function fadeMp3Volume(targetVol) {
    if (!mp3Audio) return;
    if (mp3VolTimer) clearInterval(mp3VolTimer);
    mp3VolTimer = setInterval(() => {
      if (!mp3Audio) { clearInterval(mp3VolTimer); return; }
      const diff = targetVol - mp3Audio.volume;
      if (Math.abs(diff) < 0.015) {
        mp3Audio.volume = Math.max(0, Math.min(1, targetVol));
        clearInterval(mp3VolTimer);
        mp3VolTimer = null;
      } else {
        mp3Audio.volume = Math.max(0, Math.min(1, mp3Audio.volume + diff * 0.25));
      }
    }, 35);
  }

  function init() {
    if (ctx) {
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      return ctx;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    ctx = new AudioCtx();

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-16, ctx.currentTime);
    compressor.knee.setValueAtTime(18, ctx.currentTime);
    compressor.ratio.setValueAtTime(4, ctx.currentTime);
    compressor.attack.setValueAtTime(0.005, ctx.currentTime);
    compressor.release.setValueAtTime(0.2, ctx.currentTime);

    masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.88, ctx.currentTime);

    musicGain = ctx.createGain();
    musicGain.gain.setValueAtTime(0.42, ctx.currentTime);

    sfxGain = ctx.createGain();
    sfxGain.gain.setValueAtTime(0.72, ctx.currentTime);

    reverbNode = ctx.createConvolver();
    reverbNode.buffer = createImpulseResponse(ctx, 1.3, 2.5);
    reverbWetGain = ctx.createGain();
    reverbWetGain.gain.setValueAtTime(0.22, ctx.currentTime);

    musicGain.connect(masterGain);
    musicGain.connect(reverbNode);
    sfxGain.connect(masterGain);
    sfxGain.connect(reverbNode);
    reverbNode.connect(reverbWetGain);
    reverbWetGain.connect(masterGain);
    masterGain.connect(compressor);
    compressor.connect(ctx.destination);

    noiseBuffer = createNoiseBuffer(ctx, 2.0);
    return ctx;
  }

  function createImpulseResponse(audioCtx, duration, decay) {
    const rate = audioCtx.sampleRate;
    const len = Math.floor(rate * duration);
    const impulse = audioCtx.createBuffer(2, len, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        const env = Math.pow(1 - i / len, decay);
        data[i] = (Math.random() * 2 - 1) * env;
      }
    }
    return impulse;
  }

  function createNoiseBuffer(audioCtx, duration) {
    const len = Math.floor(audioCtx.sampleRate * duration);
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.18) * 1.8));
    }
    return buf;
  }

  function setDucking(duck) {
    isDucking = duck;
    if (mp3Audio && mp3Active) {
      fadeMp3Volume(duck ? 0.10 : 0.36);
    }
    if (!ctx || !musicGain) return;
    const target = duck ? 0.12 : 0.42;
    const now = ctx.currentTime;
    musicGain.gain.cancelScheduledValues(now);
    musicGain.gain.setTargetAtTime(target, now, 0.15);
  }

  function playPianoNote(freq, time, dur, vel = 0.22, dest = musicGain) {
    if (!freq || freq <= 0) return;
    const noteGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(Math.min(5200, freq * 6.5), time);
    filter.frequency.exponentialRampToValueAtTime(Math.max(400, freq * 1.8), time + dur * 0.9);
    noteGain.gain.setValueAtTime(0.0001, time);
    noteGain.gain.linearRampToValueAtTime(vel, time + 0.012);
    noteGain.gain.exponentialRampToValueAtTime(vel * 0.45, time + Math.min(0.22, dur * 0.35));
    noteGain.gain.exponentialRampToValueAtTime(0.0005, time + dur);
    [{ mult: 1, amp: 1.0, type: "triangle" }, { mult: 2, amp: 0.35, type: "sine" }, { mult: 3, amp: 0.14, type: "sine" }].forEach(h => {
      const osc = ctx.createOscillator();
      const hg = ctx.createGain();
      osc.type = h.type;
      osc.frequency.setValueAtTime(freq * h.mult, time);
      hg.gain.setValueAtTime(h.amp, time);
      osc.connect(hg);
      hg.connect(filter);
      osc.start(time);
      osc.stop(time + dur + 0.04);
    });
    filter.connect(noteGain);
    noteGain.connect(dest);
  }

  function playMarimba(freq, time, dur, vel = 0.22, dest = musicGain) {
    if (!freq || freq <= 0) return;
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();
    const otGain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, time);
    overtone.type = "sine";
    overtone.frequency.setValueAtTime(freq * 4, time);
    otGain.gain.setValueAtTime(vel * 0.28, time);
    otGain.gain.exponentialRampToValueAtTime(0.0005, time + 0.065);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(vel, time + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0005, time + Math.min(dur, 0.52));
    osc.connect(gain);
    overtone.connect(otGain);
    otGain.connect(gain);
    gain.connect(dest);
    osc.start(time);
    overtone.start(time);
    osc.stop(time + dur + 0.03);
    overtone.stop(time + 0.08);
  }

  function playHarpPluck(freq, time, dur, vel = 0.18, dest = musicGain) {
    if (!freq || freq <= 0) return;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, time);
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(freq * 5, time);
    filter.frequency.exponentialRampToValueAtTime(freq * 1.4, time + dur);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(vel, time + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0005, time + dur);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    osc.start(time);
    osc.stop(time + dur + 0.03);
  }

  function playSoftPerc(type, time, vel = 0.15, dest = musicGain) {
    if (type === "kick") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(132, time);
      osc.frequency.exponentialRampToValueAtTime(48, time + 0.13);
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(vel, time + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0006, time + 0.25);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(time);
      osc.stop(time + 0.28);
    } else {
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer;
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.setValueAtTime(5200, time);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(vel * 0.42, time + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0005, time + 0.055);
      src.connect(hp);
      hp.connect(gain);
      gain.connect(dest);
      src.start(time);
      src.stop(time + 0.06);
    }
  }

  const FALLBACK_MELODY = [
    523.25, 0, 659.25, 783.99, 659.25, 0, 587.33, 523.25,
    440.00, 0, 523.25, 659.25, 587.33, 0, 392.00, 0
  ];
  const FALLBACK_BASS = [
    130.81, 0, 196.00, 0, 146.83, 0, 220.00, 0,
    174.61, 0, 261.63, 0, 196.00, 0, 130.81, 0
  ];

  function runScheduler() {
    if (!isMusicPlaying || !ctx) return;
    while (nextNoteTime < ctx.currentTime + 0.18) {
      if (!window.isGamePaused) {
        const s = currentStep % 16;
        if (FALLBACK_MELODY[s]) playMarimba(FALLBACK_MELODY[s], nextNoteTime, 0.34, 0.19);
        if (FALLBACK_BASS[s]) playHarpPluck(FALLBACK_BASS[s], nextNoteTime, 0.38, 0.16);
        if (s % 4 === 0) playSoftPerc("kick", nextNoteTime, 0.14);
        if (s % 2 === 1) playSoftPerc("shaker", nextNoteTime, 0.1);
        currentStep = (currentStep + 1) % 16;
      }
      nextNoteTime += 0.27;
    }
  }

  function startSynthFallback() {
    init();
    if (schedulerTimer) return;
    nextNoteTime = ctx.currentTime + 0.06;
    schedulerTimer = setInterval(runScheduler, 50);
  }

  function startMusic() {
    init();
    if (isMusicPlaying) return;
    isMusicPlaying = true;
    const btn = document.getElementById("music-btn");
    if (btn) btn.innerText = "🎵 Música: ON";

    const trackUrl = MP3_TRACKS[currentStyle] || MP3_TRACKS.ciudad;
    const el = ensureMp3Element();
    if (!el.src || !el.src.endsWith(trackUrl.replace("./", ""))) {
      el.src = trackUrl;
    }
    el.volume = isDucking ? 0.10 : 0.36;
    mp3Active = true;
    const p = el.play();
    if (p && typeof p.catch === "function") {
      p.catch(() => {
        mp3Active = false;
        if (isMusicPlaying) startSynthFallback();
      });
    }
  }

  function stopMusic() {
    isMusicPlaying = false;
    mp3Active = false;
    if (mp3Audio) {
      try { mp3Audio.pause(); } catch (e) {}
    }
    if (schedulerTimer) {
      clearInterval(schedulerTimer);
      schedulerTimer = null;
    }
    const btn = document.getElementById("music-btn");
    if (btn) btn.innerText = "🎵 Música: OFF";
  }

  function toggleMusic() {
    if (isMusicPlaying) stopMusic();
    else startMusic();
  }

  function setStyle(style) {
    currentStyle = MP3_TRACKS[style] ? style : "ciudad";
    currentStep = 0;
    if (isMusicPlaying) {
      if (schedulerTimer) { clearInterval(schedulerTimer); schedulerTimer = null; }
      const el = ensureMp3Element();
      el.src = MP3_TRACKS[currentStyle];
      el.volume = isDucking ? 0.10 : 0.36;
      mp3Active = true;
      const p = el.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => {
          mp3Active = false;
          if (isMusicPlaying) startSynthFallback();
        });
      }
    }
  }

  // ==========================================================================
  // CORE GAME & UI FOLEY
  // ==========================================================================
  function playRoulettePeg(speedRatio = 1) {
    init();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(540 + speedRatio * 240 + (Math.random() - 0.5) * 40, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.032);
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    osc.connect(gain); gain.connect(sfxGain);
    osc.start(now); osc.stop(now + 0.045);

    const click = ctx.createBufferSource();
    click.buffer = noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass"; bp.frequency.setValueAtTime(1900, now); bp.Q.setValueAtTime(2.5, now);
    const cg = ctx.createGain();
    cg.gain.setValueAtTime(0.2, now); cg.gain.exponentialRampToValueAtTime(0.001, now + 0.018);
    click.connect(bp); bp.connect(cg); cg.connect(sfxGain);
    click.start(now); click.stop(now + 0.02);
  }

  function playVictoryChime() {
    init();
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => {
      const t = now + i * 0.065;
      playMarimba(f, t, 0.55, 0.28, sfxGain);
      playPianoNote(f * 0.5, t, 0.7, 0.16, sfxGain);
    });
    if (typeof window.burstConfetti === "function") window.burstConfetti();
  }

  function playSoftError() {
    init();
    const now = ctx.currentTime;
    [250, 185].forEach((f, i) => {
      const t = now + i * 0.11;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 0.78, t + 0.13);
      gain.gain.setValueAtTime(0.24, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      osc.connect(gain); gain.connect(sfxGain);
      osc.start(t); osc.stop(t + 0.16);
    });
  }

  function playCloudPop() {
    init();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.28);
    g.gain.setValueAtTime(0.3, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(g); g.connect(sfxGain);
    osc.start(now); osc.stop(now + 0.32);

    const puff = ctx.createBufferSource();
    puff.buffer = noiseBuffer;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass"; lp.frequency.setValueAtTime(950, now); lp.frequency.exponentialRampToValueAtTime(180, now + 0.26);
    const pg = ctx.createGain();
    pg.gain.setValueAtTime(0.28, now); pg.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    puff.connect(lp); lp.connect(pg); pg.connect(sfxGain);
    puff.start(now); puff.stop(now + 0.3);
  }

  function playWingFlap(pitch = 1.0) {
    init();
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(340 * pitch, now);
    bp.frequency.exponentialRampToValueAtTime(820 * pitch, now + 0.06);
    bp.frequency.exponentialRampToValueAtTime(240 * pitch, now + 0.14);
    bp.Q.setValueAtTime(1.4, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.045);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    src.connect(bp); bp.connect(gain); gain.connect(sfxGain);
    src.start(now); src.stop(now + 0.17);
  }

  function playWaterSpray() {
    init();
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(1600, now);
    bp.frequency.exponentialRampToValueAtTime(2800, now + 0.12);
    bp.frequency.exponentialRampToValueAtTime(900, now + 0.34);
    bp.Q.setValueAtTime(0.9, now);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.32, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    src.connect(bp); bp.connect(g); g.connect(sfxGain);
    src.start(now); src.stop(now + 0.38);
  }

  let chompToggle = false;
  function playPollenChomp() {
    init();
    const now = ctx.currentTime;
    chompToggle = !chompToggle;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(chompToggle ? 420 : 540, now);
    osc.frequency.exponentialRampToValueAtTime(chompToggle ? 650 : 380, now + 0.065);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
    osc.connect(g); g.connect(sfxGain);
    osc.start(now); osc.stop(now + 0.08);
  }

  function playNectarSip() {
    init();
    const now = ctx.currentTime;
    [659.25, 880, 1174.66].forEach((f, i) => playMarimba(f, now + i * 0.045, 0.35, 0.25, sfxGain));
  }

  function playPowerUp() {
    init();
    const now = ctx.currentTime;
    [440, 554.37, 659.25, 880, 1108.73, 1318.51].forEach((f, i) => playPianoNote(f, now + i * 0.045, 0.38, 0.24, sfxGain));
  }

  function playChaserZap() {
    init();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(1240, now + 0.16);
    g.gain.setValueAtTime(0.28, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    osc.connect(g); g.connect(sfxGain);
    osc.start(now); osc.stop(now + 0.2);
  }

  function playStepChime(stepIdx = 0) {
    init();
    const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
    playMarimba(scale[stepIdx % scale.length], ctx.currentTime, 0.35, 0.26, sfxGain);
  }

  // ==========================================================================
  // REALISTIC PROFESSION SOUND EFFECTS (for Museum, Memory 3D & All Games!)
  // ==========================================================================
  function playProfessionSound(key = "maestra") {
    init();
    const now = ctx.currentTime;

    if (key === "bombero") {
      // Friendly two-tone fire truck horn + water splash!
      [620, 490, 620, 490].forEach((f, i) => {
        const t = now + i * 0.14;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.22, t + 0.02);
        g.gain.setValueAtTime(0.2, t + 0.11);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.135);
        osc.connect(g); g.connect(sfxGain);
        osc.start(t); osc.stop(t + 0.14);
      });
      return;
    }

    if (key === "policia" || key === "socorrista") {
      // Crisp bright whistle trill!
      const osc = ctx.createOscillator();
      const vib = ctx.createOscillator();
      const vg = ctx.createGain();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(key === "policia" ? 2650 : 2850, now);
      vib.frequency.setValueAtTime(34, now);
      vg.gain.setValueAtTime(140, now);
      vib.connect(vg); vg.connect(osc.frequency);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.18, now + 0.02);
      g.gain.setValueAtTime(0.16, now + 0.34);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
      osc.connect(g); g.connect(sfxGain);
      osc.start(now); vib.start(now);
      osc.stop(now + 0.46); vib.stop(now + 0.46);
      return;
    }

    if (key === "medica" || key === "enfermera") {
      // Warm gentle stethoscope heartbeat "lub-dub, lub-dub"
      [0, 0.18, 0.62, 0.8].forEach((off, i) => {
        const t = now + off;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(i % 2 === 0 ? 115 : 88, t);
        osc.frequency.exponentialRampToValueAtTime(42, t + 0.11);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.36, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
        osc.connect(g); g.connect(sfxGain);
        osc.start(t); osc.stop(t + 0.14);
      });
      return;
    }

    if (key === "maestra" || key === "bibliotecaria" || key === "cocinero" || key === "panadero") {
      // Warm cheerful bell "ding-ding!"
      const freqs = (key === "cocinero" || key === "panadero") ? [1046.5, 1318.5] : [880, 1108.73, 1318.5];
      freqs.forEach((f, i) => {
        const t = now + i * (key === "cocinero" ? 0.18 : 0.12);
        playPianoNote(f, t, 0.65, 0.25, sfxGain);
        playMarimba(f * 2, t, 0.35, 0.12, sfxGain);
      });
      return;
    }

    if (key === "astronauta") {
      // Exciting rocket whoosh + twinkling star chime!
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer;
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(220, now);
      lp.frequency.exponentialRampToValueAtTime(1600, now + 0.28);
      lp.frequency.exponentialRampToValueAtTime(400, now + 0.56);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.28, now + 0.09);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
      src.connect(lp); lp.connect(g); g.connect(sfxGain);
      src.start(now); src.stop(now + 0.6);
      [880, 1174.66, 1567.98].forEach((f, i) => playMarimba(f, now + 0.22 + i * 0.08, 0.45, 0.2, sfxGain));
      return;
    }

    if (key === "veterinaria") {
      // Cute friendly puppy "woof-woof!"
      [0, 0.22].forEach(off => {
        const t = now + off;
        const osc = ctx.createOscillator();
        const bp = ctx.createBiquadFilter();
        const g = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(340, t);
        osc.frequency.exponentialRampToValueAtTime(210, t + 0.12);
        bp.type = "bandpass"; bp.frequency.setValueAtTime(750, t); bp.Q.setValueAtTime(2.5, t);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.26, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
        osc.connect(bp); bp.connect(g); g.connect(sfxGain);
        osc.start(t); osc.stop(t + 0.14);
      });
      return;
    }

    if (key === "carpintero" || key === "albanil") {
      // Realistic wooden hammer tap-tap-tap!
      [0, 0.16, 0.32].forEach(off => {
        const t = now + off;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(key === "carpintero" ? 480 : 620, t);
        osc.frequency.exponentialRampToValueAtTime(140, t + 0.04);
        g.gain.setValueAtTime(0.35, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
        osc.connect(g); g.connect(sfxGain);
        osc.start(t); osc.stop(t + 0.06);
      });
      return;
    }

    if (key === "musico") {
      // Joyful acoustic guitar/piano arpeggio!
      [261.63, 329.63, 392.00, 523.25, 659.25, 783.99].forEach((f, i) => {
        playPianoNote(f, now + i * 0.06, 0.65, 0.24, sfxGain);
      });
      return;
    }

    if (key === "pintora") {
      // Gentle expressive paintbrush swoosh + bright chord
      playWingFlap(1.4);
      [523.25, 659.25, 783.99].forEach((f, i) => playHarpPluck(f, now + 0.08 + i * 0.06, 0.55, 0.22, sfxGain));
      return;
    }

    if (key === "dentista") {
      // Sparkling clean tooth shine chime!
      [1046.5, 1318.51, 1567.98, 2093].forEach((f, i) => playMarimba(f, now + i * 0.055, 0.38, 0.2, sfxGain));
      return;
    }

    if (key === "peluquera") {
      // Crisp double scissors snip-snip!
      [0, 0.16].forEach(off => {
        const t = now + off;
        const src = ctx.createBufferSource();
        src.buffer = noiseBuffer;
        const hp = ctx.createBiquadFilter();
        hp.type = "highpass"; hp.frequency.setValueAtTime(3800, t);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.32, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
        src.connect(hp); hp.connect(g); g.connect(sfxGain);
        src.start(t); src.stop(t + 0.055);
      });
      return;
    }

    if (key === "cartero") {
      // Cheerful brass postal horn (two bright fifths!)
      [523.25, 783.99].forEach((f, i) => {
        const t = now + i * 0.18;
        const osc = ctx.createOscillator();
        const lp = ctx.createBiquadFilter();
        const g = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(f, t);
        lp.type = "lowpass"; lp.frequency.setValueAtTime(1600, t);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.18, t + 0.025);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
        osc.connect(lp); lp.connect(g); g.connect(sfxGain);
        osc.start(t); osc.stop(t + 0.26);
      });
      return;
    }

    if (key === "cientifica") {
      // Bubbly chemistry flask pop-pop-pop!
      [0, 0.12, 0.23, 0.36].forEach((off, i) => {
        const t = now + off;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        const base = 360 + i * 110;
        osc.frequency.setValueAtTime(base, t);
        osc.frequency.exponentialRampToValueAtTime(base * 2.1, t + 0.065);
        g.gain.setValueAtTime(0.24, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.075);
        osc.connect(g); g.connect(sfxGain);
        osc.start(t); osc.stop(t + 0.08);
      });
      return;
    }

    if (key === "piloto") {
      // Smooth sunny airplane pass whoosh
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(220, now);
      bp.frequency.exponentialRampToValueAtTime(980, now + 0.25);
      bp.frequency.exponentialRampToValueAtTime(190, now + 0.56);
      bp.Q.setValueAtTime(1.8, now);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.26, now + 0.14);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
      src.connect(bp); bp.connect(g); g.connect(sfxGain);
      src.start(now); src.stop(now + 0.6);
      return;
    }

    if (key === "fotografa") {
      // Authentic crisp camera shutter click!
      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass"; bp.frequency.setValueAtTime(2900, now); bp.Q.setValueAtTime(1.5, now);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.35, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
      src.connect(bp); bp.connect(g); g.connect(sfxGain);
      src.start(now); src.stop(now + 0.05);
      playMarimba(1200, now + 0.05, 0.08, 0.12, sfxGain);
      return;
    }

    if (key === "jardinera" || key === "pescador") {
      // Gentle water sprinkle / splash shimmer
      playWaterSpray();
      return;
    }

    if (key === "mecanico" || key === "electricista" || key === "fontanero") {
      // Crisp wrench metallic clink-clink
      [0, 0.14].forEach(off => {
        playMarimba(1396.91, now + off, 0.16, 0.22, sfxGain);
        playMarimba(2093.0, now + off, 0.1, 0.12, sfxGain);
      });
      return;
    }

    // Default cheerful xylophone note for remaining professions/items
    [523.25, 659.25, 783.99].forEach((f, i) => playMarimba(f, now + i * 0.06, 0.35, 0.22, sfxGain));
  }

  // Platformer & Memory SFX
  function playJump() {
    init();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.14);
    g.gain.setValueAtTime(0.24, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(g); g.connect(sfxGain);
    osc.start(now); osc.stop(now + 0.17);
  }

  function playDoubleJump() {
    init();
    playWingFlap(1.3);
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(460, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.12);
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(g); g.connect(sfxGain);
    osc.start(now); osc.stop(now + 0.15);
  }

  function playCoinRing() {
    init();
    const now = ctx.currentTime;
    playMarimba(987.77, now, 0.22, 0.26, sfxGain);
    playMarimba(1318.51, now + 0.055, 0.36, 0.28, sfxGain);
  }

  function playMysteryBlock() {
    init();
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => playPianoNote(f, now + i * 0.045, 0.32, 0.24, sfxGain));
  }

  function playBounceMushroom() {
    init();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(780, now + 0.22);
    g.gain.setValueAtTime(0.3, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc.connect(g); g.connect(sfxGain);
    osc.start(now); osc.stop(now + 0.26);
  }

  function playSpeedBoost() {
    init();
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(450, now);
    bp.frequency.exponentialRampToValueAtTime(2600, now + 0.28);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.24, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    src.connect(bp); bp.connect(g); g.connect(sfxGain);
    src.start(now); src.stop(now + 0.34);
    playMarimba(880, now, 0.25, 0.2, sfxGain);
    playMarimba(1174.66, now + 0.07, 0.3, 0.22, sfxGain);
  }

  function playCardFlip() {
    init();
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    const hp = ctx.createBiquadFilter();
    hp.type = "bandpass";
    hp.frequency.setValueAtTime(1800, now);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    src.connect(hp); hp.connect(g); g.connect(sfxGain);
    src.start(now); src.stop(now + 0.07);
  }

  return {
    init,
    startMusic,
    stopMusic,
    toggleMusic,
    setStyle,
    setDucking,
    isMusicActive: () => isMusicPlaying,
    playRoulettePeg,
    playVictoryChime,
    playSoftError,
    playCloudPop,
    playWingFlap,
    playWaterSpray,
    playPollenChomp,
    playNectarSip,
    playPowerUp,
    playChaserZap,
    playStepChime,
    playProfessionSound,
    playJump,
    playDoubleJump,
    playCoinRing,
    playMysteryBlock,
    playBounceMushroom,
    playSpeedBoost,
    playCardFlip
  };
})();
