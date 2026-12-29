// ============================================================================
// GAMES-ARCADE.JS — Infantil 5 Años: Mundo de Profesiones
// Juegos de acción con física fluida delta-time (60/120fps):
// 1. El Bombero al Rescate (8 rutas urbanas sin repetir)
// 2. Comecocos del Cartero (4 laberintos de calles + Súper-Sello dorado)
// 3. Sumas y Restas del Piloto (Carriles o Vuelo Libre 360°, visual)
// 4. Super Aventura de la Astronauta y el Chef (Plataformas tipo Mario & Sonic)
// ============================================================================

let activeKeyDownHandler = null;
let activeKeyUpHandler = null;
let heldKeys = new Set();
let activeArcadeInstance = 0;

window.addEventListener("blur", () => heldKeys.clear());

function showLevelCompleteOverlay({ emoji, title, fact, scoreText, nextLabel, onNext }) {
  window.isLevelCompletePause = true;
  if (typeof stopAnimationLoop === "function") stopAnimationLoop();
  const stage = document.getElementById("stage-content");
  if (!stage) return;
  const old = document.getElementById("level-complete-overlay");
  if (old) old.remove();

  const overlay = document.createElement("div");
  overlay.id = "level-complete-overlay";
  overlay.style.cssText = "position:absolute; inset:0; z-index:40; background:rgba(5,12,30,0.84); backdrop-filter:blur(6px); border-radius:22px; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:18px; text-align:center; gap:12px; animation:popIn 0.28s ease-out;";
  overlay.innerHTML = `
    <div style="font-size:3rem; line-height:1;">${emoji}</div>
    <h3 class="title-3d" style="font-size:clamp(1.6rem, 3vw, 2.3rem);">${title}</h3>
    ${scoreText ? `<div style="font-size:1.15rem; color:#6ee7b7; font-weight:800;">${scoreText}</div>` : ""}
    <div style="max-width:680px; background:rgba(30,58,138,0.82); border:2.5px solid #fde047; border-radius:18px; padding:12px 18px; font-size:1.08rem; color:#fef9c3; line-height:1.4;">
      💡 <strong>¿Sabías qué?</strong> ${fact}
    </div>
    <div style="display:flex; gap:12px; flex-wrap:wrap; justify-content:center; margin-top:4px;">
      <button id="lc-next-btn" class="btn-pill btn-pause" style="font-size:1.2rem; padding:13px 28px; box-shadow:0 6px 20px rgba(245,158,11,0.5);">➡️ ${nextLabel}</button>
      <button id="lc-home-btn" class="btn-pill btn-menu" style="font-size:1.1rem; padding:12px 24px;">🏠 Menú</button>
    </div>
  `;
  stage.appendChild(overlay);
  const nextBtn = overlay.querySelector("#lc-next-btn");
  const homeBtn = overlay.querySelector("#lc-home-btn");
  if (nextBtn) nextBtn.onclick = () => {
    window.isLevelCompletePause = false;
    cancelAllSpeech();
    overlay.remove();
    if (onNext) onNext();
  };
  if (homeBtn) homeBtn.onclick = () => {
    window.isLevelCompletePause = false;
    overlay.remove();
    goHome();
  };
}

function clearArcadeInputs() {
  heldKeys.clear();
  if (activeKeyDownHandler) {
    window.removeEventListener("keydown", activeKeyDownHandler);
    activeKeyDownHandler = null;
  }
  if (activeKeyUpHandler) {
    window.removeEventListener("keyup", activeKeyUpHandler);
    activeKeyUpHandler = null;
  }
}

function bindArcadeKeys(onDown) {
  clearArcadeInputs();
  activeKeyDownHandler = (e) => {
    const k = e.key;
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(k)) {
      e.preventDefault();
    }
    const low = k.toLowerCase();
    const wasHeld = heldKeys.has(low);
    heldKeys.add(low);
    if (onDown && !wasHeld) onDown(low, e);
  };
  activeKeyUpHandler = (e) => {
    heldKeys.delete(e.key.toLowerCase());
  };
  window.addEventListener("keydown", activeKeyDownHandler, { passive: false });
  window.addEventListener("keyup", activeKeyUpHandler);
}

function bindHoldButton(btn, keyName, onPress) {
  if (!btn) return;
  const start = (e) => {
    if (e.cancelable) e.preventDefault();
    heldKeys.add(keyName);
    btn.classList.add("pressed");
    if (onPress) onPress();
  };
  const stop = () => {
    heldKeys.delete(keyName);
    btn.classList.remove("pressed");
  };
  btn.addEventListener("pointerdown", start);
  btn.addEventListener("pointerup", stop);
  btn.addEventListener("pointerleave", stop);
  btn.addEventListener("pointercancel", stop);
}

const retryMessagesDeck = new Deck([
  "¡No pasa nada, inténtalo de nuevo!",
  "¡Casi! Prueba otra vez, tú puedes.",
  "¡Ánimo, vuelve a intentarlo!",
  "¡Uy, por poquito! Fíjate bien.",
  "¡Tranquilo, inténtalo otra vez que lo vas a conseguir!",
  "¡Buen intento! Mira con atención y prueba de nuevo.",
  "¡Sigue así, vuelve a probar!",
  "¡No te preocupes, inténtalo una vez más!",
  "¡Vas genial! Inténtalo de nuevo con calma.",
  "¡Muy cerca! Observa bien y vuelve a elegir."
]);

// ============================================================================
// JUEGO 1: EL BOMBERO AL RESCATE (8 RUTAS URBANAS SIN REPETIR)
// ============================================================================
const fireRoutesDeck = new Deck([
  {
    name: "Plaza Mayor",
    start: { x: 95, y: 205 },
    fires: [
      { x: 350, y: 95, homeX: 350, homeY: 95, phase: 0 },
      { x: 685, y: 315, homeX: 685, homeY: 315, phase: 1.8 },
      { x: 965, y: 120, homeX: 965, homeY: 120, phase: 3.4 }
    ],
    obstacles: [
      { x: 225, y: 155, w: 86, h: 86, type: "tree" },
      { x: 515, y: 72, w: 94, h: 88, type: "building" },
      { x: 795, y: 215, w: 80, h: 74, type: "cone" }
    ]
  },
  {
    name: "Parque de las Flores",
    start: { x: 95, y: 95 },
    fires: [
      { x: 285, y: 325, homeX: 285, homeY: 325, phase: 0.5 },
      { x: 645, y: 100, homeX: 645, homeY: 100, phase: 2.1 },
      { x: 955, y: 300, homeX: 955, homeY: 300, phase: 4.0 }
    ],
    obstacles: [
      { x: 215, y: 108, w: 94, h: 88, type: "building" },
      { x: 475, y: 215, w: 86, h: 86, type: "tree" },
      { x: 755, y: 118, w: 94, h: 88, type: "building" }
    ]
  },
  {
    name: "Mercado Municipal",
    start: { x: 95, y: 310 },
    fires: [
      { x: 385, y: 105, homeX: 385, homeY: 105, phase: 1.1 },
      { x: 700, y: 295, homeX: 700, homeY: 295, phase: 2.8 },
      { x: 960, y: 95, homeX: 960, homeY: 95, phase: 4.9 }
    ],
    obstacles: [
      { x: 235, y: 205, w: 86, h: 86, type: "tree" },
      { x: 535, y: 108, w: 80, h: 74, type: "cone" },
      { x: 805, y: 185, w: 86, h: 86, type: "tree" }
    ]
  },
  {
    name: "Colegio del Sol",
    start: { x: 95, y: 205 },
    fires: [
      { x: 325, y: 315, homeX: 325, homeY: 315, phase: 0.3 },
      { x: 615, y: 95, homeX: 615, homeY: 95, phase: 2.4 },
      { x: 945, y: 255, homeX: 945, homeY: 255, phase: 5.1 }
    ],
    obstacles: [
      { x: 208, y: 78, w: 94, h: 88, type: "building" },
      { x: 458, y: 208, w: 80, h: 74, type: "cone" },
      { x: 738, y: 108, w: 86, h: 86, type: "tree" }
    ]
  },
  {
    name: "Avenida del Puerto",
    start: { x: 95, y: 112 },
    fires: [
      { x: 410, y: 295, homeX: 410, homeY: 295, phase: 0.9 },
      { x: 690, y: 110, homeX: 690, homeY: 110, phase: 3.1 },
      { x: 955, y: 308, homeX: 955, homeY: 308, phase: 4.5 }
    ],
    obstacles: [
      { x: 235, y: 188, w: 86, h: 86, type: "tree" },
      { x: 518, y: 88, w: 94, h: 88, type: "building" },
      { x: 788, y: 208, w: 94, h: 88, type: "building" }
    ]
  },
  {
    name: "Estación Central",
    start: { x: 95, y: 300 },
    fires: [
      { x: 310, y: 100, homeX: 310, homeY: 100, phase: 1.4 },
      { x: 585, y: 310, homeX: 585, homeY: 310, phase: 3.6 },
      { x: 930, y: 150, homeX: 930, homeY: 150, phase: 0.8 }
    ],
    obstacles: [
      { x: 205, y: 185, w: 80, h: 74, type: "cone" },
      { x: 425, y: 145, w: 86, h: 86, type: "tree" },
      { x: 735, y: 235, w: 94, h: 88, type: "building" }
    ]
  },
  {
    name: "Barrio de los Panaderos",
    start: { x: 95, y: 120 },
    fires: [
      { x: 360, y: 205, homeX: 360, homeY: 205, phase: 2.0 },
      { x: 660, y: 95, homeX: 660, homeY: 95, phase: 4.2 },
      { x: 945, y: 315, homeX: 945, homeY: 315, phase: 1.0 }
    ],
    obstacles: [
      { x: 225, y: 265, w: 86, h: 86, type: "tree" },
      { x: 495, y: 185, w: 80, h: 74, type: "cone" },
      { x: 790, y: 115, w: 86, h: 86, type: "tree" }
    ]
  },
  {
    name: "Calle de la Música",
    start: { x: 95, y: 210 },
    fires: [
      { x: 330, y: 90, homeX: 330, homeY: 90, phase: 0.4 },
      { x: 640, y: 210, homeX: 640, homeY: 210, phase: 2.7 },
      { x: 950, y: 95, homeX: 950, homeY: 95, phase: 5.0 }
    ],
    obstacles: [
      { x: 220, y: 190, w: 94, h: 88, type: "building" },
      { x: 470, y: 80, w: 86, h: 86, type: "tree" },
      { x: 785, y: 235, w: 80, h: 74, type: "cone" }
    ]
  }
]);

const fireFactsDeck = new Deck([
  "¡Los bomberos llevan un traje especial resistente al calor y un casco protector para cuidar a todos!",
  "¡En el parque de bomberos se visten en menos de un minuto cuando suena la alarma de emergencia!",
  "¡El camión de bomberos lleva tanques llenos de agua y escaleras larguísimas para llegar a los tejados!",
  "¡Además de apagar fuegos, los bomberos también rescatan gatitos subidos a los árboles y ayudan en inundaciones!",
  "¡Las mangueras de bomberos lanzan agua a mucha presión para apagar las llamas rapidísimo!",
  "¡Los bomberos entrenan en equipo cada día para estar siempre listos y proteger la ciudad!",
  "¡La sirena y las luces del camión avisan a los coches para que dejen paso en la carretera!",
  "¡Un buen consejo de los bomberos es recordar el número de emergencias: el 112!"
]);

function startGame1(isNextRoute = false) {
  window.isLevelCompletePause = false;
  if (typeof stopAnimationLoop === "function") stopAnimationLoop();
  else stopActiveLoops();
  clearArcadeInputs();
  const loopToken = ++activeArcadeInstance;
  const route = fireRoutesDeck.next();
  const box = document.getElementById("stage-content");
  box.innerHTML = `
    <div class="stage-header">
      <div class="stage-title title-3d-sm">🚒 1. El Bombero al Rescate — ${route.name}</div>
      <div style="display:flex; gap:8px;">
        <button class="btn-pill btn-scores" onclick="RealAudio.playProfessionSound('bombero')" title="Escuchar sirena">🔊 Sirena</button>
        <button class="btn-pill btn-pause" onclick="togglePause()">⏸️ Pausa</button>
        <button class="btn-pill btn-menu" onclick="goHome()">🏠 Menú</button>
      </div>
    </div>
    <div id="fire-mission-box" style="background:rgba(15,23,42,0.86); border:2px solid #38bdf8; padding:7px 18px; border-radius:14px; font-size:1.08rem; color:#fde047; margin-bottom:6px; text-align:center; width:100%; max-width:1100px;">
      💦 ¡Conduce el camión de bomberos! Esquiva edificios, árboles y conos para apagar los <strong id="fire-rem">3</strong> fuegos.
    </div>
    <canvas id="fireCanvas" class="pdi-canvas" width="1100" height="410"></canvas>
    <div class="dpad-center">
      <div class="dpad-row"><button id="fire-up" class="dpad-btn">⬆️</button></div>
      <div class="dpad-row">
        <button id="fire-left" class="dpad-btn">⬅️</button>
        <button id="fire-down" class="dpad-btn">⬇️</button>
        <button id="fire-right" class="dpad-btn">➡️</button>
      </div>
    </div>
  `;

  RealAudio.playProfessionSound("bombero");
  if (!isNextRoute) {
    speakSequential("Guía al camión de bomberos por la ciudad esquivando edificios, árboles y conos para apagar los tres fuegos.");
  }

  const canvas = document.getElementById("fireCanvas");
  const ctx = canvas.getContext("2d");
  const particles = RealCanvasArt.createParticleSystem();
  const clouds = Array.from({ length: 6 }, (_, i) => ({ x: i * 210, y: 60 + (i % 3) * 120, r: 46 + (i % 2) * 20, spd: 12 + i * 2 }));

  const truck = { x: route.start.x, y: route.start.y, vx: 0, vy: 0, targetX: null, targetY: null, hurtTimer: 0, bumpCooldown: 0 };
  let fires = route.fires.map(f => ({ ...f }));
  const obstacles = route.obstacles.map(o => ({ ...o }));

  bindArcadeKeys();
  bindHoldButton(document.getElementById("fire-up"), "arrowup");
  bindHoldButton(document.getElementById("fire-down"), "arrowdown");
  bindHoldButton(document.getElementById("fire-left"), "arrowleft");
  bindHoldButton(document.getElementById("fire-right"), "arrowright");

  const setPointerTarget = (e) => {
    if (e.cancelable) e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const cx = (e.touches && e.touches.length > 0) ? e.touches[0].clientX : e.clientX;
    const cy = (e.touches && e.touches.length > 0) ? e.touches[0].clientY : e.clientY;
    truck.targetX = Math.max(40, Math.min(canvas.width - 40, ((cx - rect.left) / rect.width) * canvas.width));
    truck.targetY = Math.max(36, Math.min(canvas.height - 36, ((cy - rect.top) / rect.height) * canvas.height));
  };
  canvas.addEventListener("pointerdown", setPointerTarget);
  canvas.addEventListener("pointermove", (e) => { if (e.buttons === 1 || e.pointerType === "touch") setPointerTarget(e); });

  let routeCleared = false, elapsed = 0, lastTs = performance.now(), shakeTimer = 0;

  function loopFire(now) {
    if (loopToken !== activeArcadeInstance || !document.getElementById("fireCanvas")) return;
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;

    if (!isGamePaused) {
      elapsed += dt;
      if (shakeTimer > 0) shakeTimer = Math.max(0, shakeTimer - dt);

      if (!routeCleared) {
        if (truck.hurtTimer > 0) truck.hurtTimer -= dt;
        if (truck.bumpCooldown > 0) truck.bumpCooldown -= dt;

        let kx = 0, ky = 0;
        if (heldKeys.has("arrowleft") || heldKeys.has("a")) kx -= 1;
        if (heldKeys.has("arrowright") || heldKeys.has("d")) kx += 1;
        if (heldKeys.has("arrowup") || heldKeys.has("w")) ky -= 1;
        if (heldKeys.has("arrowdown") || heldKeys.has("s")) ky += 1;

        const maxSpd = 325;
        if (kx !== 0 || ky !== 0) {
          truck.targetX = null; truck.targetY = null;
          const len = Math.hypot(kx, ky);
          truck.vx += ((kx / len) * maxSpd - truck.vx) * Math.min(1, dt * 10);
          truck.vy += ((ky / len) * maxSpd - truck.vy) * Math.min(1, dt * 10);
        } else if (truck.targetX !== null) {
          const dx = truck.targetX - truck.x, dy = truck.targetY - truck.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 10) { truck.vx *= Math.pow(0.04, dt); truck.vy *= Math.pow(0.04, dt); }
          else {
            const spd = Math.min(maxSpd, dist * 4.5);
            truck.vx += ((dx / dist) * spd - truck.vx) * Math.min(1, dt * 11);
            truck.vy += ((dy / dist) * spd - truck.vy) * Math.min(1, dt * 11);
          }
        } else {
          truck.vx *= Math.pow(0.04, dt); truck.vy *= Math.pow(0.04, dt);
        }

        truck.x = Math.max(40, Math.min(canvas.width - 40, truck.x + truck.vx * dt));
        truck.y = Math.max(36, Math.min(canvas.height - 36, truck.y + truck.vy * dt));

        const truckR = 26;
        obstacles.forEach(obs => {
          const closestX = Math.max(obs.x + 8, Math.min(truck.x, obs.x + obs.w - 8));
          const closestY = Math.max(obs.y + 8, Math.min(truck.y, obs.y + obs.h - 8));
          const dx = truck.x - closestX, dy = truck.y - closestY;
          const dist = Math.hypot(dx, dy);
          if (dist < truckR && dist > 0.001) {
            const push = (truckR - dist) + 3;
            const nx = dx / dist, ny = dy / dist;
            truck.x += nx * push; truck.y += ny * push;
            truck.vx = nx * 165; truck.vy = ny * 165;
            truck.targetX = null; truck.targetY = null;
            if (truck.bumpCooldown <= 0) {
              truck.bumpCooldown = 1.1; truck.hurtTimer = 0.45; shakeTimer = 0.22;
              RealAudio.playSoftError();
              particles.spawn(closestX, closestY, 8, { colors: ["#cbd5e1", "#fde047", "#f97316"], minSpeed: 40, maxSpeed: 130, gravity: 80 });
              particles.addPopup(truck.x, truck.y - 26, "¡Esquiva!", "#fca5a5");
              speakSequential("¡Uy! Rodea ese obstáculo.");
            }
          }
        });

        for (let i = fires.length - 1; i >= 0; i--) {
          const f = fires[i];
          if (Math.hypot(f.x - truck.x, f.y - truck.y) < 48) {
            fires.splice(i, 1);
            recordResult(true);
            RealAudio.playWaterSpray();
            RealAudio.playStepChime(3 - fires.length);
            particles.spawn(f.x, f.y, 22, { colors: ["#38bdf8", "#bae6fd", "#ffffff"], shape: "droplet", minSpeed: 70, maxSpeed: 220, gravity: 110 });
            particles.addPopup(f.x, f.y - 12, "💦 ¡APAGADO! +1", "#7dd3fc");
            const remEl = document.getElementById("fire-rem");
            if (remEl) remEl.innerText = fires.length;

            if (fires.length === 0) {
              routeCleared = true;
              soundBell();
              const fact = fireFactsDeck.next();
              const mb = document.getElementById("fire-mission-box");
              if (mb) mb.innerText = `💡 CURIOSIDAD DEL BOMBERO: ${fact}`;
              speakSequential(`¡Bravo, fuego apagado! ${fact} Pulsa el botón cuando quieras ir a otra calle.`);
              showLevelCompleteOverlay({
                emoji: "🚒",
                title: "¡Fuego apagado!",
                fact,
                nextLabel: "¡Siguiente Calle!",
                onNext: () => startGame1(true)
              });
            }
          }
        }
      }

      ctx.save();
      if (shakeTimer > 0) ctx.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8);
      RealCanvasArt.drawDaylightCityBg(ctx, canvas.width, canvas.height, elapsed, clouds);

      if (truck.targetX !== null && Math.hypot(truck.targetX - truck.x, truck.targetY - truck.y) > 18) {
        ctx.strokeStyle = "rgba(56, 189, 248, 0.5)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(truck.targetX, truck.targetY, 12 + Math.sin(elapsed * 8) * 3, 0, Math.PI * 2);
        ctx.stroke();
      }

      obstacles.forEach(obs => RealCanvasArt.drawCityObstacle(ctx, obs, elapsed));
      fires.forEach(f => RealCanvasArt.drawAnimatedFire(ctx, f.x, f.y, elapsed));
      RealCanvasArt.drawAnimatedFireTruck(ctx, truck.x, truck.y, truck.vx, truck.vy, elapsed, truck.hurtTimer > 0);
      particles.updateAndDraw(ctx, dt);
      ctx.restore();
    }

    activeLoopId = requestAnimationFrame(loopFire);
  }
  activeLoopId = requestAnimationFrame(loopFire);
}

// ============================================================================
// JUEGO 2: COMECOCOS DEL CARTERO (4 LABERINTOS DE CALLES + SÚPER-SELLO)
// ============================================================================
const postmanFactsDeck = new Deck([
  "¡El cartero y la cartera reparten cartas, postales y paquetes en todas las casas y pueblos!",
  "¡Antes de enviar una carta ponemos un sello en la esquina y la dirección de destino!",
  "¡Los carteros usan bolsas cómodas, bicis, motos o furgonetas amarillas para llegar rápido!",
  "¡El código postal ayuda a que cada carta llegue exactamente al barrio y calle correctos!",
  "¡En los pueblos de montaña los carteros llevan cartas incluso en los días de lluvia o nieve!",
  "¡Recibir una carta escrita a mano por un amigo o abuelo hace muchísima ilusión!"
]);

const POSTMAN_MAZES = [
  [
    "#####################",
    "#P..#.....F.....#..P#",
    "#.#.#.###.#.###.#.#.#",
    "#F....#...C...#....F#",
    " .###.#.## ##.#.###. ",
    "#.....#.......#.....#",
    "#.#.###.##.##.###.#.#",
    "#F..S.....F.....C..F#",
    "#####################"
  ],
  [
    "#####################",
    "#P.F....#...#....F.P#",
    "#.#####.#.#.#.#####.#",
    "#.....#...C...#.....#",
    " .###.###. .###.###. ",
    "#F....#...F...#....F#",
    "#.###.#.#####.#.###.#",
    "#..S......F......C..#",
    "#####################"
  ],
  [
    "#####################",
    "#P....#...F...#....P#",
    "#.##....#####....##.#",
    "#F......# C #......F#",
    " .#####.#   #.#####. ",
    "#.....#.......#.....#",
    "#.##..##.###.##..##.#",
    "#F..S.....F.....C..F#",
    "#####################"
  ],
  [
    "#####################",
    "#P..F...#...#...F..P#",
    "#.##.##.#.#.#.##.##.#",
    "#....#....C....#....#",
    " .##.#.#######.#.##. ",
    "#F...#....F....#...F#",
    "#.####.##.#.##.####.#",
    "#..S......F......C..#",
    "#####################"
  ]
];

const mazeDeck2 = new Deck([0, 1, 2, 3]);
const MAIL_PALETTES = [
  { petal: "#fef9c3", center: "#ef4444" },
  { petal: "#e0f2fe", center: "#0284c7" },
  { petal: "#fce7f3", center: "#db2777" },
  { petal: "#dcfce7", center: "#16a34a" },
  { petal: "#ffedd5", center: "#ea580c" },
  { petal: "#ede9fe", center: "#7c3aed" }
];

function startGame2(isNextStage = false) {
  window.isLevelCompletePause = false;
  if (typeof stopAnimationLoop === "function") stopAnimationLoop();
  else stopActiveLoops();
  clearArcadeInputs();
  const loopToken = ++activeArcadeInstance;

  const mazeIdx = mazeDeck2.next();
  const rawMaze = POSTMAN_MAZES[mazeIdx];
  const ROWS = rawMaze.length, COLS = rawMaze[0].length, TILE = 50;
  const W = COLS * TILE, H = ROWS * TILE;

  const box = document.getElementById("stage-content");
  box.innerHTML = `
    <div class="stage-header">
      <div class="stage-title title-3d-sm">📮 2. Comecocos del Cartero — Barrio ${mazeIdx + 1}</div>
      <div style="display:flex; gap:8px;">
        <button class="btn-pill btn-scores" onclick="RealAudio.playProfessionSound('cartero')">🔊 Trompeta</button>
        <button class="btn-pill btn-pause" onclick="togglePause()">⏸️ Pausa</button>
        <button class="btn-pill btn-menu" onclick="goHome()">🏠 Menú</button>
      </div>
    </div>
    <div id="post-hud" style="display:flex; flex-wrap:wrap; gap:10px; align-items:center; justify-content:space-between; width:100%; max-width:1050px; background:rgba(30,58,138,0.9); border:2px solid #facc15; padding:6px 16px; border-radius:16px; margin-bottom:6px;">
      <div style="display:flex; gap:14px; align-items:center; font-weight:700; font-size:1.05rem;">
        <span id="pac-lives">❤️❤️❤️</span>
        <span style="color:#fde047;">💌 Cartas: <strong id="pac-letters">0 / 6</strong></span>
        <span style="color:#6ee7b7;">⭐ Puntos: <strong id="pac-score">0</strong></span>
      </div>
      <div id="post-mission" style="font-size:0.96rem; color:#fef08a; font-weight:700; text-align:right;">
        ✨ ¡Recoge las cartas y coge la ⭐ Súper-Estampilla para espantar a las nubes traviesas!
      </div>
    </div>
    <canvas id="postCanvas" class="pdi-canvas" width="${W}" height="${H}" style="max-width:1050px;"></canvas>
    <div class="dpad-center">
      <div class="dpad-row"><button id="pac-up" class="dpad-btn">⬆️</button></div>
      <div class="dpad-row">
        <button id="pac-left" class="dpad-btn">⬅️</button>
        <button id="pac-down" class="dpad-btn">⬇️</button>
        <button id="pac-right" class="dpad-btn">➡️</button>
      </div>
    </div>
  `;

  if (!isNextStage) {
    RealAudio.playProfessionSound("cartero");
    speakSequential("¡Bienvenido al Comecocos del Cartero! Recoge las cartas por el barrio. Si coges una súper estampilla dorada podrás espantar a las nubes traviesas.");
  }

  const canvas = document.getElementById("postCanvas");
  const ctx = canvas.getContext("2d");
  const particles = RealCanvasArt.createParticleSystem();

  const walls = [], pellets = [], letters = [], powerUps = [], chaserSpawns = [];
  let startPos = { x: TILE * 4.5, y: TILE * 7.5 };
  let colorIdx = 0;

  for (let r = 0; r < ROWS; r++) {
    walls[r] = [];
    for (let c = 0; c < COLS; c++) {
      const ch = rawMaze[r][c];
      const cx = c * TILE + TILE / 2, cy = r * TILE + TILE / 2;
      walls[r][c] = (ch === "#");
      if (ch === ".") pellets.push({ x: cx, y: cy, eaten: false });
      if (ch === "F") letters.push({ x: cx, y: cy, eaten: false, palette: MAIL_PALETTES[colorIdx++ % MAIL_PALETTES.length] });
      if (ch === "P") powerUps.push({ x: cx, y: cy, eaten: false });
      if (ch === "S") startPos = { x: cx, y: cy };
      if (ch === "C") chaserSpawns.push({ x: cx, y: cy });
    }
  }

  const totalLetters = letters.length;
  let pacScore = 0, lives = 3, powerTimer = 0, invulnTimer = 0, shakeTimer = 0, roundOver = false;

  const updateHud = () => {
    const eatenL = letters.filter(f => f.eaten).length;
    const flEl = document.getElementById("pac-letters");
    const scEl = document.getElementById("pac-score");
    const lvEl = document.getElementById("pac-lives");
    if (flEl) flEl.innerText = `${eatenL} / ${totalLetters}`;
    if (scEl) scEl.innerText = pacScore;
    if (lvEl) lvEl.innerText = "❤️".repeat(Math.max(0, lives)) + "🖤".repeat(Math.max(0, 3 - lives));
  };

  const player = { x: startPos.x, y: startPos.y, dirX: 1, dirY: 0, wantX: 1, wantY: 0, angle: 0, speed: 178 };
  const chaserConfigs = [{ color: "#ef4444", speed: 92, chaseBias: 0.62 }, { color: "#a855f7", speed: 82, chaseBias: 0.45 }];
  const chasers = chaserSpawns.slice(0, 2).map((sp, i) => ({
    x: sp.x, y: sp.y, homeX: sp.x, homeY: sp.y, dirX: i === 0 ? -1 : 1, dirY: 0,
    color: chaserConfigs[i % 2].color, speed: chaserConfigs[i % 2].speed, chaseBias: chaserConfigs[i % 2].chaseBias,
    angle: 0, respawnTimer: 0
  }));

  function isWallTile(col, row) {
    if (row < 0 || row >= ROWS) return true;
    if (col < 0 || col >= COLS) return row !== 4;
    return walls[row][col];
  }
  function canMoveDir(x, y, dx, dy) {
    return !isWallTile(Math.floor(x / TILE) + dx, Math.floor(y / TILE) + dy);
  }

  let pointerTarget = null;
  const setDirFromPointer = (e) => {
    if (e.cancelable) e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const cx = (e.touches && e.touches.length > 0) ? e.touches[0].clientX : e.clientX;
    const cy = (e.touches && e.touches.length > 0) ? e.touches[0].clientY : e.clientY;
    pointerTarget = { x: ((cx - rect.left) / rect.width) * W, y: ((cy - rect.top) / rect.height) * H };
  };
  canvas.addEventListener("pointerdown", setDirFromPointer);
  canvas.addEventListener("pointermove", (e) => { if (e.buttons === 1 || e.pointerType === "touch") setDirFromPointer(e); });

  bindArcadeKeys((k) => {
    pointerTarget = null;
    if (k === "arrowup" || k === "w") { player.wantX = 0; player.wantY = -1; }
    if (k === "arrowdown" || k === "s") { player.wantX = 0; player.wantY = 1; }
    if (k === "arrowleft" || k === "a") { player.wantX = -1; player.wantY = 0; }
    if (k === "arrowright" || k === "d") { player.wantX = 1; player.wantY = 0; }
  });
  const bindPacBtn = (id, dx, dy, keyName) => {
    const el = document.getElementById(id);
    if (el) bindHoldButton(el, keyName, () => { pointerTarget = null; player.wantX = dx; player.wantY = dy; });
  };
  bindPacBtn("pac-up", 0, -1, "arrowup");
  bindPacBtn("pac-down", 0, 1, "arrowdown");
  bindPacBtn("pac-left", -1, 0, "arrowleft");
  bindPacBtn("pac-right", 1, 0, "arrowright");
  updateHud();

  let elapsed = 0, lastTs = performance.now();

  function moveEntityInMaze(ent, dt, spd, chooseDirFn) {
    const col = Math.floor(ent.x / TILE), row = Math.floor(ent.y / TILE);
    const inTunnel = col < 0 || col >= COLS;
    if (inTunnel) {
      ent.dirY = 0;
      ent.y = 4 * TILE + TILE / 2;
      if (ent.dirX === 0) ent.dirX = col < 0 ? -1 : 1;
      ent.x += ent.dirX * spd * dt;
      if (ent.x < -TILE * 0.35) ent.x = W + TILE * 0.3;
      if (ent.x > W + TILE * 0.35) ent.x = -TILE * 0.3;
      ent.angle = Math.atan2(ent.dirY, ent.dirX);
      return;
    }
    const centerX = col * TILE + TILE / 2, centerY = row * TILE + TILE / 2;
    const distToCenter = Math.hypot(ent.x - centerX, ent.y - centerY);
    if (chooseDirFn && ent.wantX !== undefined && ent.wantX === -ent.dirX && ent.wantY === -ent.dirY && (ent.wantX !== 0 || ent.wantY !== 0)) {
      ent.dirX = ent.wantX; ent.dirY = ent.wantY;
    }
    if (distToCenter <= Math.max(8, spd * dt * 1.45)) {
      if (chooseDirFn) chooseDirFn(ent, col, row, centerX, centerY);
      if (isWallTile(col + ent.dirX, row + ent.dirY)) { ent.x = centerX; ent.y = centerY; return; }
    }
    ent.x += ent.dirX * spd * dt; ent.y += ent.dirY * spd * dt;
    if (ent.dirX !== 0) ent.y += (centerY - ent.y) * Math.min(1, dt * 16);
    if (ent.dirY !== 0) ent.x += (centerX - ent.x) * Math.min(1, dt * 16);
    if (ent.x < -TILE * 0.35) ent.x = W + TILE * 0.3;
    if (ent.x > W + TILE * 0.35) ent.x = -TILE * 0.3;
    if (ent.dirX !== 0 || ent.dirY !== 0) ent.angle = Math.atan2(ent.dirY, ent.dirX);
  }

  function loopPac(now) {
    if (loopToken !== activeArcadeInstance || !document.getElementById("postCanvas")) return;
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;

    if (!isGamePaused) {
      elapsed += dt;
      if (shakeTimer > 0) shakeTimer = Math.max(0, shakeTimer - dt);

      if (!roundOver) {
        if (powerTimer > 0) powerTimer = Math.max(0, powerTimer - dt);
        if (invulnTimer > 0) invulnTimer = Math.max(0, invulnTimer - dt);

        if (heldKeys.has("arrowup") || heldKeys.has("w")) { player.wantX = 0; player.wantY = -1; }
        else if (heldKeys.has("arrowdown") || heldKeys.has("s")) { player.wantX = 0; player.wantY = 1; }
        else if (heldKeys.has("arrowleft") || heldKeys.has("a")) { player.wantX = -1; player.wantY = 0; }
        else if (heldKeys.has("arrowright") || heldKeys.has("d")) { player.wantX = 1; player.wantY = 0; }
        else if (pointerTarget) {
          const dx = pointerTarget.x - player.x, dy = pointerTarget.y - player.y;
          if (Math.hypot(dx, dy) < 16) pointerTarget = null;
          else {
            const horiz = { dx: dx >= 0 ? 1 : -1, dy: 0 }, vert = { dx: 0, dy: dy >= 0 ? 1 : -1 };
            const primary = Math.abs(dx) >= Math.abs(dy) ? horiz : vert;
            const secondary = Math.abs(dx) >= Math.abs(dy) ? vert : horiz;
            if (canMoveDir(player.x, player.y, primary.dx, primary.dy)) { player.wantX = primary.dx; player.wantY = primary.dy; }
            else if (canMoveDir(player.x, player.y, secondary.dx, secondary.dy)) { player.wantX = secondary.dx; player.wantY = secondary.dy; }
            else { player.wantX = primary.dx; player.wantY = primary.dy; }
          }
        }

        moveEntityInMaze(player, dt, powerTimer > 0 ? player.speed * 1.18 : player.speed, (ent, col, row, cx, cy) => {
          if ((ent.wantX !== ent.dirX || ent.wantY !== ent.dirY) && !isWallTile(col + ent.wantX, row + ent.wantY)) {
            ent.x = cx; ent.y = cy; ent.dirX = ent.wantX; ent.dirY = ent.wantY;
          }
        });

        pellets.forEach(p => {
          if (!p.eaten && Math.hypot(p.x - player.x, p.y - player.y) < 22) {
            p.eaten = true; pacScore += 5; RealAudio.playPollenChomp(); updateHud();
          }
        });

        powerUps.forEach(pu => {
          if (!pu.eaten && Math.hypot(pu.x - player.x, pu.y - player.y) < 28) {
            pu.eaten = true; powerTimer = 7.5; pacScore += 50;
            RealAudio.playPowerUp();
            particles.spawn(pu.x, pu.y, 24, { colors: ["#fde047", "#f59e0b", "#ffffff", "#38bdf8"], shape: "star", minSpeed: 70, maxSpeed: 240, gravity: 40 });
            particles.addPopup(pu.x, pu.y - 12, "⚡ ¡SELLO TURBO!", "#fde047");
            const mEl = document.getElementById("post-mission");
            if (mEl) mEl.innerText = "⚡ ¡SELLO EXPRESS ACTIVO! ¡Ahora puedes espantar a las nubes azules!";
            updateHud();
          }
        });

        letters.forEach(lt => {
          if (roundOver) return;
          if (!lt.eaten && Math.hypot(lt.x - player.x, lt.y - player.y) < 28) {
            lt.eaten = true; pacScore += 25; recordResult(true);
            RealAudio.playNectarSip();
            particles.spawn(lt.x, lt.y, 20, { colors: [lt.palette.center, "#fde047", "#ffffff"], shape: "star", minSpeed: 60, maxSpeed: 200, gravity: 60 });
            particles.addPopup(lt.x, lt.y - 12, "💌 ¡CARTA! +25", "#fde047");
            updateHud();
            if (letters.every(f => f.eaten)) {
              roundOver = true; soundBell();
              const fact = postmanFactsDeck.next();
              const mEl = document.getElementById("post-mission");
              if (mEl) mEl.innerText = `📮 CURIOSIDAD DEL CARTERO: ${fact}`;
              speakSequential(`¡Fantástico! Has recogido todas las cartas. ${fact} Pulsa el botón cuando quieras ir a otro barrio.`);
              showLevelCompleteOverlay({
                emoji: "📮",
                title: "¡Barrio Completado!",
                fact,
                scoreText: `⭐ Puntos: ${pacScore}`,
                nextLabel: "¡Siguiente Barrio!",
                onNext: () => startGame2(true)
              });
            }
          }
        });

        const dirs = [{ dx: 1, dy: 0 }, { dx: -1, dy: 0 }, { dx: 0, dy: 1 }, { dx: 0, dy: -1 }];
        chasers.forEach(ch => {
          if (ch.respawnTimer > 0) { ch.respawnTimer -= dt; return; }
          moveEntityInMaze(ch, dt, powerTimer > 0 ? ch.speed * 0.72 : ch.speed, (ent, col, row, cx, cy) => {
            const valid = dirs.filter(d => !isWallTile(col + d.dx, row + d.dy) && !(d.dx === -ent.dirX && d.dy === -ent.dirY));
            const choices = valid.length > 0 ? valid : dirs.filter(d => !isWallTile(col + d.dx, row + d.dy));
            if (choices.length === 0) return;
            let picked = choices[0];
            if (powerTimer > 0) {
              let maxD = -1;
              choices.forEach(d => {
                const dist = Math.hypot((col + d.dx) * TILE + TILE / 2 - player.x, (row + d.dy) * TILE + TILE / 2 - player.y);
                if (dist > maxD) { maxD = dist; picked = d; }
              });
            } else if (Math.random() < ent.chaseBias) {
              let minD = Infinity;
              choices.forEach(d => {
                const dist = Math.hypot((col + d.dx) * TILE + TILE / 2 - player.x, (row + d.dy) * TILE + TILE / 2 - player.y);
                if (dist < minD) { minD = dist; picked = d; }
              });
            } else { picked = choices[Math.floor(Math.random() * choices.length)]; }
            if (picked.dx !== ent.dirX || picked.dy !== ent.dirY) { ent.x = cx; ent.y = cy; ent.dirX = picked.dx; ent.dirY = picked.dy; }
          });

          if (Math.hypot(ch.x - player.x, ch.y - player.y) < 30) {
            if (powerTimer > 0) {
              pacScore += 100; recordResult(true); RealAudio.playChaserZap();
              particles.spawn(ch.x, ch.y, 24, { colors: ["#38bdf8", "#fde047", "#ffffff"], shape: "star", minSpeed: 80, maxSpeed: 240, gravity: 40 });
              particles.addPopup(ch.x, ch.y - 14, "¡ZAS! +100 ⭐", "#38bdf8");
              ch.x = ch.homeX; ch.y = ch.homeY; ch.respawnTimer = 2.8; updateHud();
            } else if (invulnTimer <= 0) {
              lives--; recordResult(false); shakeTimer = 0.3; RealAudio.playSoftError();
              particles.spawn(player.x, player.y, 18, { colors: ["#ef4444", "#fde047", "#f97316"], minSpeed: 70, maxSpeed: 190, gravity: 90 });
              updateHud();
              if (lives <= 0) {
                roundOver = true;
                triggerGameOverModal("🌧️ ¡TE ATRAPÓ LA NUBE!");
              } else {
                invulnTimer = 2.4;
                player.x = startPos.x; player.y = startPos.y;
                player.dirX = 1; player.dirY = 0; player.wantX = 1; player.wantY = 0;
                pointerTarget = null;
                chasers.forEach(c => {
                  if (Math.hypot(c.x - startPos.x, c.y - startPos.y) < 150) {
                    c.x = c.homeX; c.y = c.homeY; c.respawnTimer = 1.4;
                  }
                });
                particles.addPopup(player.x, player.y - 22, "¡Cuidado! ❤️", "#fca5a5");
                speakSequential("¡Uy, casi! Todavía tienes vidas, sigue recogiendo cartas.");
              }
            }
          }
        });
      }

      ctx.save();
      if (shakeTimer > 0) ctx.translate((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 9);
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "#0f172a"); bg.addColorStop(1, "#1e293b");
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (!walls[r][c]) continue;
          const wx = c * TILE + 4, wy = r * TILE + 4, ws = TILE - 8;
          const wGrad = ctx.createLinearGradient(wx, wy, wx, wy + ws);
          wGrad.addColorStop(0, "#2563eb"); wGrad.addColorStop(1, "#1e3a8a");
          ctx.fillStyle = wGrad; ctx.beginPath(); ctx.roundRect(wx, wy, ws, ws, 11); ctx.fill();
          ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 2.4; ctx.stroke();
        }
      }
      [0, W - 8].forEach(tx => { ctx.fillStyle = "rgba(250, 204, 21, 0.5)"; ctx.fillRect(tx, 4 * TILE + 6, 8, TILE - 12); });
      pellets.forEach(p => { if (!p.eaten) { ctx.fillStyle = "#fde68a"; ctx.beginPath(); ctx.arc(p.x, p.y, 4.2, 0, Math.PI * 2); ctx.fill(); } });
      letters.forEach(lt => { if (!lt.eaten) RealCanvasArt.drawMailParcel(ctx, lt.x, lt.y, lt.palette, elapsed, false); });
      powerUps.forEach(pu => { if (!pu.eaten) RealCanvasArt.drawMailParcel(ctx, pu.x, pu.y, null, elapsed, true); });

      if (powerTimer > 0) {
        const ratio = powerTimer / 7.5;
        ctx.fillStyle = "rgba(15, 23, 42, 0.7)";
        ctx.beginPath(); ctx.roundRect(W / 2 - 140, 8, 280, 14, 7); ctx.fill();
        ctx.fillStyle = powerTimer < 2.2 && Math.floor(elapsed * 10) % 2 === 0 ? "#f8fafc" : "#fde047";
        ctx.beginPath(); ctx.roundRect(W / 2 - 138, 10, 276 * ratio, 10, 5); ctx.fill();
      }

      const blinking = powerTimer > 0 && powerTimer < 2.2 && Math.floor(elapsed * 10) % 2 === 0;
      chasers.forEach(ch => { if (ch.respawnTimer <= 0) RealCanvasArt.drawCityChaser(ctx, ch.x, ch.y, ch.angle, ch.color, elapsed, powerTimer > 0, blinking); });
      RealCanvasArt.drawAnimatedMailVan(ctx, player.x, player.y, player.angle, elapsed, powerTimer > 0, invulnTimer > 0);
      particles.updateAndDraw(ctx, dt);
      ctx.restore();
    }
    activeLoopId = requestAnimationFrame(loopPac);
  }
  activeLoopId = requestAnimationFrame(loopPac);
}

// ============================================================================
// JUEGO 3: SUMAS Y RESTAS DEL PILOTO (SUMAS, RESTAS Y MIXTAS REUNIFICADAS)
// ============================================================================
let mathOpMode = "mix";
let mathLvlMode = "inicial";
let mathFlyMode = "carriles";
let planeLane = 1;
let mathDoneCount = 0;

const sumInitDeck = new Deck([
  { op: "+", a: 1, b: 1 }, { op: "+", a: 2, b: 1 }, { op: "+", a: 1, b: 2 }, { op: "+", a: 2, b: 2 },
  { op: "+", a: 3, b: 1 }, { op: "+", a: 1, b: 3 }, { op: "+", a: 3, b: 2 }, { op: "+", a: 2, b: 3 },
  { op: "+", a: 4, b: 1 }, { op: "+", a: 3, b: 3 }, { op: "+", a: 4, b: 2 }, { op: "+", a: 2, b: 4 },
  { op: "+", a: 5, b: 1 }, { op: "+", a: 4, b: 3 }, { op: "+", a: 3, b: 4 }, { op: "+", a: 5, b: 2 },
  { op: "+", a: 4, b: 4 }, { op: "+", a: 5, b: 3 }, { op: "+", a: 6, b: 2 }, { op: "+", a: 5, b: 4 },
  { op: "+", a: 6, b: 3 }, { op: "+", a: 5, b: 5 }, { op: "+", a: 7, b: 2 }, { op: "+", a: 7, b: 3 }
]);
const subInitDeck = new Deck([
  { op: "-", a: 3, b: 1 }, { op: "-", a: 4, b: 1 }, { op: "-", a: 4, b: 2 }, { op: "-", a: 5, b: 2 },
  { op: "-", a: 5, b: 3 }, { op: "-", a: 6, b: 2 }, { op: "-", a: 6, b: 3 }, { op: "-", a: 6, b: 4 },
  { op: "-", a: 7, b: 2 }, { op: "-", a: 7, b: 3 }, { op: "-", a: 7, b: 4 }, { op: "-", a: 8, b: 3 },
  { op: "-", a: 8, b: 4 }, { op: "-", a: 8, b: 5 }, { op: "-", a: 9, b: 3 }, { op: "-", a: 9, b: 4 },
  { op: "-", a: 9, b: 5 }, { op: "-", a: 10, b: 2 }, { op: "-", a: 10, b: 3 }, { op: "-", a: 10, b: 4 },
  { op: "-", a: 10, b: 5 }, { op: "-", a: 10, b: 6 }, { op: "-", a: 8, b: 2 }, { op: "-", a: 9, b: 2 }
]);
const sumAdvDeck = new Deck([
  { op: "+", a: 6, b: 5 }, { op: "+", a: 7, b: 5 }, { op: "+", a: 8, b: 4 }, { op: "+", a: 8, b: 5 },
  { op: "+", a: 9, b: 4 }, { op: "+", a: 7, b: 6 }, { op: "+", a: 7, b: 7 }, { op: "+", a: 8, b: 6 },
  { op: "+", a: 9, b: 5 }, { op: "+", a: 9, b: 6 }, { op: "+", a: 8, b: 7 }, { op: "+", a: 8, b: 8 },
  { op: "+", a: 10, b: 5 }, { op: "+", a: 10, b: 6 }, { op: "+", a: 9, b: 7 }, { op: "+", a: 9, b: 8 },
  { op: "+", a: 10, b: 7 }, { op: "+", a: 11, b: 6 }, { op: "+", a: 12, b: 5 }, { op: "+", a: 10, b: 8 },
  { op: "+", a: 9, b: 9 }, { op: "+", a: 10, b: 9 }, { op: "+", a: 11, b: 8 }, { op: "+", a: 10, b: 10 }
]);
const subAdvDeck = new Deck([
  { op: "-", a: 11, b: 3 }, { op: "-", a: 11, b: 5 }, { op: "-", a: 12, b: 4 }, { op: "-", a: 12, b: 5 },
  { op: "-", a: 12, b: 7 }, { op: "-", a: 13, b: 4 }, { op: "-", a: 13, b: 6 }, { op: "-", a: 13, b: 8 },
  { op: "-", a: 14, b: 5 }, { op: "-", a: 14, b: 6 }, { op: "-", a: 14, b: 8 }, { op: "-", a: 15, b: 6 },
  { op: "-", a: 15, b: 7 }, { op: "-", a: 15, b: 8 }, { op: "-", a: 15, b: 9 }, { op: "-", a: 16, b: 7 },
  { op: "-", a: 16, b: 8 }, { op: "-", a: 17, b: 7 }, { op: "-", a: 17, b: 9 }, { op: "-", a: 18, b: 8 },
  { op: "-", a: 18, b: 9 }, { op: "-", a: 19, b: 7 }, { op: "-", a: 20, b: 6 }, { op: "-", a: 20, b: 10 }
]);

const pilotFactsDeck = new Deck([
  "¡Los pilotos de avión miran mapas del cielo y hablan con la torre de control por radio!",
  "¡Antes de despegar, el piloto y el copiloto revisan juntos todos los botones de la cabina!",
  "¡Los aviones vuelan tan alto que muchas veces pasan por encima de todas las nubes de lluvia!",
  "¡Las alas del avión tienen una forma especial que atrapa el aire para poder sostenerse en el cielo!",
  "¡Un buen piloto también sabe mucho de matemáticas para calcular rutas y tiempos de viaje!"
]);

const VISUAL_COUNTERS = ["🥖", "🍎", "📚", "💌", "⭐"];

function startGame3() {
  window.isLevelCompletePause = false;
  if (typeof stopAnimationLoop === "function") stopAnimationLoop();
  else stopActiveLoops();
  clearArcadeInputs();
  mathDoneCount = 0;
  renderMathSetupScreen();
  RealAudio.playProfessionSound("piloto");
  speakSequential("Bienvenido a Sumas y Restas del Piloto. Elige si quieres sumas, restas o combinadas, el nivel y el modo de vuelo.");
}

function renderMathSetupScreen() {
  window.isLevelCompletePause = false;
  if (typeof stopAnimationLoop === "function") stopAnimationLoop();
  clearArcadeInputs();
  const box = document.getElementById("stage-content");
  const pill = (active) => active
    ? "box-shadow: 0 0 0 4px #fde047, 0 8px 20px rgba(0,0,0,0.4); transform:scale(1.05);"
    : "opacity:0.78;";
  box.innerHTML = `
    <div class="stage-header">
      <div class="stage-title title-3d-sm">✈️ 3. Sumas y Restas del Piloto — Elige tu Vuelo</div>
      <div style="display:flex; gap:8px;">
        <button class="btn-pill btn-scores" onclick="RealAudio.playProfessionSound('piloto')">🔊 Avioneta</button>
        <button class="btn-pill btn-pause" onclick="togglePause()">⏸️ Pausa</button>
        <button class="btn-pill btn-menu" onclick="goHome()">🏠 Menú</button>
      </div>
    </div>
    <div style="display:flex; flex-direction:column; gap:14px; align-items:center; width:100%; max-width:900px; margin:auto;">
      <div style="text-align:center;">
        <div style="color:#fde047; font-weight:700; margin-bottom:6px; font-size:1.1rem;">1️⃣ ¿Qué operación quieres practicar?</div>
        <div style="display:flex; gap:12px; flex-wrap:wrap; justify-content:center;">
          <button class="btn-pill btn-scores" style="font-size:1.12rem; padding:12px 22px; ${pill(mathOpMode==='suma')}" onclick="mathOpMode='suma'; renderMathSetupScreen();">➕ Solo Sumas</button>
          <button class="btn-pill btn-roulette" style="font-size:1.12rem; padding:12px 22px; ${pill(mathOpMode==='resta')}" onclick="mathOpMode='resta'; renderMathSetupScreen();">➖ Solo Restas</button>
          <button class="btn-pill btn-pause" style="font-size:1.12rem; padding:12px 22px; ${pill(mathOpMode==='mix')}" onclick="mathOpMode='mix'; renderMathSetupScreen();">🔀 Sumas y Restas</button>
        </div>
      </div>
      <div style="text-align:center;">
        <div style="color:#fde047; font-weight:700; margin-bottom:6px; font-size:1.1rem;">2️⃣ Nivel de dificultad:</div>
        <div style="display:flex; gap:12px; flex-wrap:wrap; justify-content:center;">
          <button class="btn-pill btn-music" style="font-size:1.12rem; padding:12px 22px; background:linear-gradient(135deg,#10b981,#059669); color:#fff; ${pill(mathLvlMode==='inicial')}" onclick="mathLvlMode='inicial'; renderMathSetupScreen();">🟢 Inicial (Hasta 10 con dibujos)</button>
          <button class="btn-pill btn-menu" style="font-size:1.12rem; padding:12px 22px; ${pill(mathLvlMode==='avanzado')}" onclick="mathLvlMode='avanzado'; renderMathSetupScreen();">🔴 Avanzado (Hasta el 20)</button>
        </div>
      </div>
      <div style="text-align:center;">
        <div style="color:#fde047; font-weight:700; margin-bottom:6px; font-size:1.1rem;">3️⃣ Modo de vuelo:</div>
        <div style="display:flex; gap:12px; flex-wrap:wrap; justify-content:center;">
          <button class="btn-pill btn-scores" style="font-size:1.1rem; padding:12px 22px; ${pill(mathFlyMode==='carriles')}" onclick="mathFlyMode='carriles'; renderMathSetupScreen();">✈️ Carriles (Subir y Bajar)</button>
          <button class="btn-pill btn-roulette" style="font-size:1.1rem; padding:12px 22px; ${pill(mathFlyMode==='libre')}" onclick="mathFlyMode='libre'; renderMathSetupScreen();">☁️ Vuelo Libre 360°</button>
        </div>
      </div>
      <button class="btn-pill btn-pause" style="font-size:1.4rem; padding:15px 40px; margin-top:6px; box-shadow:0 8px 25px rgba(245,158,11,0.5);" onclick="runUnifiedMathRound()">🚀 ¡DESPEGAR AHORA!</button>
    </div>
  `;
}

function pickNextMathProblem() {
  const isAdd = mathOpMode === "suma" ? true : mathOpMode === "resta" ? false : (Math.random() < 0.5);
  return mathLvlMode === "inicial"
    ? (isAdd ? sumInitDeck.next() : subInitDeck.next())
    : (isAdd ? sumAdvDeck.next() : subAdvDeck.next());
}

function runUnifiedMathRound() {
  window.isLevelCompletePause = false;
  if (typeof stopAnimationLoop === "function") stopAnimationLoop();
  else stopActiveLoops();
  clearArcadeInputs();
  const loopToken = ++activeArcadeInstance;
  const prob = pickNextMathProblem();
  const isAdd = prob.op === "+";
  const a = prob.a, b = prob.b, ans = isAdd ? (a + b) : (a - b);
  const icon = VISUAL_COUNTERS[mathDoneCount % VISUAL_COUNTERS.length];

  let visualHTML = "";
  if (mathLvlMode === "inicial") {
    if (isAdd) {
      const grpA = Array.from({ length: a }, (_, i) => `<span class="item-stay" style="animation-delay:${(i * 0.1).toFixed(2)}s;">${icon}</span>`).join("");
      const grpB = Array.from({ length: b }, (_, i) => `<span class="item-stay" style="animation-delay:${(0.2 + i * 0.1).toFixed(2)}s;">${icon}</span>`).join("");
      visualHTML = `<div style="display:flex; align-items:center; gap:8px; font-size:1.55rem; flex-wrap:wrap; justify-content:center;"><span>${grpA}</span><span style="color:#38bdf8;font-weight:800;">➕</span><span>${grpB}</span></div>`;
    } else {
      const stay = Array.from({ length: ans }, (_, i) => `<span class="item-stay" style="animation-delay:${(i * 0.1).toFixed(2)}s;">${icon}</span>`).join("");
      const away = Array.from({ length: b }, (_, i) => `<span class="item-fade-away" style="animation-delay:${(0.35 + i * 0.14).toFixed(2)}s;">${icon}</span>`).join("");
      visualHTML = `<div style="display:flex; align-items:center; gap:5px; font-size:1.55rem; flex-wrap:wrap; justify-content:center;">${stay}${away}</div>`;
    }
  }

  const box = document.getElementById("stage-content");
  box.innerHTML = `
    <div class="stage-header">
      <div class="stage-title title-3d-sm">✈️ 3. ${isAdd ? "Sumas" : "Restas"} del Piloto (${mathLvlMode.toUpperCase()})</div>
      <div style="display:flex; gap:8px;">
        <button class="btn-pill btn-scores" onclick="renderMathSetupScreen()">⚙️ Opciones</button>
        <button class="btn-pill btn-pause" onclick="togglePause()">⏸️ Pausa</button>
        <button class="btn-pill btn-menu" onclick="goHome()">🏠 Menú</button>
      </div>
    </div>
    <div id="pilot-fact-bar" style="background:rgba(15,23,42,0.9); border:3px solid #fbbf24; padding:7px 22px; border-radius:18px; display:flex; align-items:center; gap:18px; margin-bottom:4px; flex-wrap:wrap; justify-content:center; width:100%; max-width:1080px;">
      <span style="font-family:'Righteous'; font-size:2.2rem; color:#fde047;">${a} ${isAdd ? "+" : "−"} ${b} = ?</span>
      ${visualHTML}
    </div>
    <canvas id="pilotCanvas" class="pdi-canvas" width="1100" height="390"></canvas>
    ${mathFlyMode === "carriles" ? `
      <div class="dpad-center">
        <div class="dpad-row">
          <button class="dpad-btn" style="width:175px; font-size:1.22rem;" onclick="movePlaneLane(-1)">⬆️ SUBIR</button>
          <button class="dpad-btn" style="width:175px; font-size:1.22rem;" onclick="movePlaneLane(1)">⬇️ BAJAR</button>
        </div>
      </div>
    ` : `<p style="font-size:1rem; color:#fef08a; font-weight:700; margin-top:4px;">👆 Arrastra o toca directamente la nube correcta (o usa las flechas del teclado)</p>`}
  `;
  speakSequential(isAdd ? `Cuánto es ${a} más ${b}` : `Cuánto es ${a} menos ${b}`);

  const canvas = document.getElementById("pilotCanvas");
  const ctx = canvas.getContext("2d");
  const particles = RealCanvasArt.createParticleSystem();

  const optsSet = new Set([ans]);
  while (optsSet.size < 3) optsSet.add(Math.max(0, ans + (Math.floor(Math.random() * 6) - 3)));
  const shuffledOpts = Array.from(optsSet).sort(() => Math.random() - 0.5);
  const laneY = [78, 195, 312];

  const clouds = mathFlyMode === "carriles"
    ? shuffledOpts.map((val, idx) => ({ x: 1030 + idx * 35, y: laneY[idx], lane: idx, val, vx: -(mathLvlMode === "inicial" ? 95 : 135), vy: 0, exploded: false }))
    : shuffledOpts.map((val, idx) => ({ ...[{ x: 430, y: 110, vx: 46, vy: 44 }, { x: 700, y: 275, vx: -46, vy: -50 }, { x: 930, y: 155, vx: -42, vy: 46 }][idx], lane: idx, val, exploded: false }));

  const plane = { x: 165, y: laneY[planeLane], vx: 0, vy: 0, targetX: null, targetY: null, facingLeft: false };

  window.movePlaneLane = (delta) => {
    const next = Math.max(0, Math.min(2, planeLane + delta));
    if (next !== planeLane) { planeLane = next; RealAudio.playWingFlap(delta < 0 ? 1.15 : 0.85); }
  };

  bindArcadeKeys((k) => {
    if (mathFlyMode === "carriles") {
      if (k === "arrowup" || k === "w") window.movePlaneLane(-1);
      if (k === "arrowdown" || k === "s") window.movePlaneLane(1);
    }
  });

  let roundResolved = false, scrollX = 0, elapsed = 0, lastTs = performance.now();

  function resolveCloud(cl) {
    if (cl.exploded || roundResolved) return;
    if (cl.val === ans) {
      roundResolved = true; mathDoneCount++; recordResult(true); soundBell();
      particles.spawn(cl.x, cl.y, 28, { colors: ["#fde047", "#38bdf8", "#34d399", "#ffffff"], shape: "star", minSpeed: 80, maxSpeed: 260, gravity: 80 });
      particles.addPopup(cl.x, cl.y - 18, `¡${ans}! 🌟`, "#fde047");
      const phrase = isAdd ? `${a} más ${b} son ${ans}` : `${a} menos ${b} son ${ans}`;
      if (mathDoneCount % 3 === 0) {
        const fact = pilotFactsDeck.next();
        document.getElementById("pilot-fact-bar").innerHTML = `<span style="font-size:1.1rem; color:#6ee7b7; font-weight:700;">✈️ ${fact}</span>`;
        speakSequential(`¡Excelente! ${phrase}. ${fact}`, () => { if (document.getElementById("pilotCanvas")) runUnifiedMathRound(); });
      } else {
        speakSequential(`¡Excelente! ${phrase}`, () => { if (document.getElementById("pilotCanvas")) runUnifiedMathRound(); });
      }
    } else {
      cl.exploded = true; recordResult(false); RealAudio.playCloudPop(); speakSequential(retryMessagesDeck.next());
      particles.spawn(cl.x, cl.y, 20, { colors: ["#e2e8f0", "#cbd5e1", "#94a3b8", "#fca5a5"], shape: "smoke", minSpeed: 40, maxSpeed: 150, gravity: -20, minR: 7, maxR: 15 });
      particles.addPopup(cl.x, cl.y - 10, "¡Prueba otra!", "#fca5a5");
    }
  }

  const handleTouch = (e, isTap) => {
    if (e.cancelable) e.preventDefault();
    if (isGamePaused || roundResolved) return;
    const rect = canvas.getBoundingClientRect();
    const cx = (e.touches && e.touches.length > 0) ? e.touches[0].clientX : e.clientX;
    const cy = (e.touches && e.touches.length > 0) ? e.touches[0].clientY : e.clientY;
    const x = Math.max(40, Math.min(canvas.width - 40, ((cx - rect.left) / rect.width) * canvas.width));
    const y = Math.max(40, Math.min(canvas.height - 40, ((cy - rect.top) / rect.height) * canvas.height));
    if (mathFlyMode === "carriles") {
      const nl = y < 136 ? 0 : (y < 254 ? 1 : 2);
      if (nl !== planeLane) { planeLane = nl; RealAudio.playWingFlap(1.0); }
    } else {
      plane.targetX = x; plane.targetY = y;
      if (isTap) RealAudio.playWingFlap(1.0);
    }
    if (isTap) {
      clouds.forEach(cl => {
        if (!cl.exploded && Math.hypot(cl.x - x, cl.y - y) < 76) {
          if (mathFlyMode === "carriles") planeLane = cl.lane;
          else { plane.x = cl.x; plane.y = cl.y; }
          resolveCloud(cl);
        }
      });
    }
  };
  canvas.addEventListener("pointerdown", (e) => handleTouch(e, true));
  canvas.addEventListener("pointermove", (e) => { if (e.buttons === 1 || e.pointerType === "touch") handleTouch(e, false); });

  function loopMath(now) {
    if (loopToken !== activeArcadeInstance || !document.getElementById("pilotCanvas")) return;
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    if (!isGamePaused) {
      elapsed += dt;
      scrollX += (mathFlyMode === "carriles" ? 85 : 42) * dt;
      if (mathFlyMode === "carriles") {
        const prevY = plane.y;
        plane.y += (laneY[planeLane] - plane.y) * Math.min(1, dt * 11);
        plane.vy = (plane.y - prevY) / Math.max(0.001, dt);
        plane.vx = 160; plane.facingLeft = false;
      } else if (!roundResolved) {
        let kx = 0, ky = 0;
        if (heldKeys.has("arrowleft") || heldKeys.has("a")) kx -= 1;
        if (heldKeys.has("arrowright") || heldKeys.has("d")) kx += 1;
        if (heldKeys.has("arrowup") || heldKeys.has("w")) ky -= 1;
        if (heldKeys.has("arrowdown") || heldKeys.has("s")) ky += 1;
        const maxSpd = 350;
        if (kx !== 0 || ky !== 0) {
          plane.targetX = null; plane.targetY = null;
          const len = Math.hypot(kx, ky);
          plane.vx += ((kx / len) * maxSpd - plane.vx) * Math.min(1, dt * 10);
          plane.vy += ((ky / len) * maxSpd - plane.vy) * Math.min(1, dt * 10);
        } else if (plane.targetX !== null) {
          const dx = plane.targetX - plane.x, dy = plane.targetY - plane.y, dist = Math.hypot(dx, dy);
          if (dist < 10) { plane.vx *= Math.pow(0.04, dt); plane.vy *= Math.pow(0.04, dt); }
          else {
            const spd = Math.min(maxSpd, dist * 5.2);
            plane.vx += ((dx / dist) * spd - plane.vx) * Math.min(1, dt * 12);
            plane.vy += ((dy / dist) * spd - plane.vy) * Math.min(1, dt * 12);
          }
        } else { plane.vx *= Math.pow(0.04, dt); plane.vy *= Math.pow(0.04, dt); }
        plane.x = Math.max(42, Math.min(canvas.width - 42, plane.x + plane.vx * dt));
        plane.y = Math.max(42, Math.min(canvas.height - 42, plane.y + plane.vy * dt));
        if (Math.abs(plane.vx) > 25) plane.facingLeft = plane.vx < 0;
      }

      if (!roundResolved) {
        clouds.forEach(cl => {
          if (cl.exploded) return;
          cl.x += cl.vx * dt; cl.y += cl.vy * dt;
          if (mathFlyMode === "carriles") { if (cl.x < -90) cl.x = canvas.width + 90; }
          else { if (cl.x < 260 || cl.x > 1015) cl.vx *= -1; if (cl.y < 68 || cl.y > 330) cl.vy *= -1; }
          if (Math.hypot(cl.x - plane.x, cl.y - plane.y) < 66) resolveCloud(cl);
        });
      }

      RealCanvasArt.drawCitySkyBg(ctx, canvas.width, canvas.height, elapsed, scrollX);
      if (mathFlyMode === "carriles") {
        laneY.forEach(ly => {
          ctx.strokeStyle = "rgba(255, 255, 255, 0.25)"; ctx.lineWidth = 2; ctx.setLineDash([16, 18]);
          ctx.beginPath(); ctx.moveTo(0, ly); ctx.lineTo(canvas.width, ly); ctx.stroke(); ctx.setLineDash([]);
        });
      }
      clouds.forEach(cl => {
        if (!cl.exploded) RealCanvasArt.drawVolumetricCloud(ctx, cl.x, cl.y, cl.val, elapsed, mathFlyMode === "carriles" && cl.lane === planeLane);
      });
      RealCanvasArt.drawAnimatedAirplane(ctx, plane.x, plane.y, plane.vx, plane.vy, elapsed, plane.facingLeft);
      particles.updateAndDraw(ctx, dt);
    }
    activeLoopId = requestAnimationFrame(loopMath);
  }
  activeLoopId = requestAnimationFrame(loopMath);
}

// ============================================================================
// JUEGO 4: SUPER AVENTURA DE LA ASTRONAUTA Y EL CHEF (TIPO MARIO & SONIC)
// ============================================================================
let platformerHero = "astronauta";

const PLATFORMER_LEVELS = [
  {
    name: "Ciudad Soleada",
    theme: "city",
    worldWidth: 2700,
    platforms: [
      { x: 0, y: 345, w: 520, h: 75 }, { x: 580, y: 315, w: 280, h: 105 },
      { x: 340, y: 225, w: 170, h: 30, cloud: true }, { x: 920, y: 345, w: 420, h: 75 },
      { x: 1020, y: 205, w: 190, h: 30, cloud: true }, { x: 1410, y: 295, w: 300, h: 125 },
      { x: 1780, y: 345, w: 460, h: 75 }, { x: 1890, y: 210, w: 200, h: 30, cloud: true },
      { x: 2300, y: 325, w: 400, h: 95 }
    ],
    trampolines: [{ x: 470, y: 345 }, { x: 1270, y: 345 }, { x: 2170, y: 345 }],
    blocks: [{ x: 280, y: 215 }, { x: 1100, y: 215 }, { x: 1970, y: 225 }],
    rings: [{ x: 720, y: 245 }, { x: 1560, y: 225 }],
    enemies: [{ x: 1040, y: 335, minX: 950, maxX: 1220 }, { x: 1960, y: 335, minX: 1810, maxX: 2130 }],
    goalX: 2560, goalY: 325
  },
  {
    name: "Estación Lunar",
    theme: "space",
    worldWidth: 2750,
    platforms: [
      { x: 0, y: 345, w: 440, h: 75 }, { x: 490, y: 275, w: 240, h: 34, cloud: true },
      { x: 780, y: 215, w: 240, h: 34, cloud: true }, { x: 1070, y: 335, w: 420, h: 85 },
      { x: 1550, y: 265, w: 250, h: 34, cloud: true }, { x: 1850, y: 200, w: 250, h: 34, cloud: true },
      { x: 2150, y: 330, w: 600, h: 90 }
    ],
    trampolines: [{ x: 390, y: 345 }, { x: 1430, y: 335 }],
    blocks: [{ x: 600, y: 155 }, { x: 1250, y: 205 }, { x: 1950, y: 95 }],
    rings: [{ x: 900, y: 155 }, { x: 1680, y: 195 }],
    enemies: [{ x: 1180, y: 325, minX: 1100, maxX: 1390 }, { x: 2280, y: 320, minX: 2180, maxX: 2440 }],
    goalX: 2610, goalY: 330
  },
  {
    name: "Gran Cocina del Arcoíris",
    theme: "kitchen",
    worldWidth: 2800,
    platforms: [
      { x: 0, y: 345, w: 480, h: 75 }, { x: 540, y: 295, w: 260, h: 125 },
      { x: 860, y: 235, w: 230, h: 32, cloud: true }, { x: 1140, y: 345, w: 460, h: 75 },
      { x: 1660, y: 260, w: 250, h: 32, cloud: true }, { x: 1960, y: 345, w: 320, h: 75 },
      { x: 2330, y: 315, w: 470, h: 105 }
    ],
    trampolines: [{ x: 430, y: 345 }, { x: 1540, y: 345 }, { x: 2230, y: 345 }],
    blocks: [{ x: 650, y: 175 }, { x: 1320, y: 215 }, { x: 2080, y: 215 }],
    rings: [{ x: 970, y: 165 }, { x: 1780, y: 190 }],
    enemies: [{ x: 1260, y: 335, minX: 1170, maxX: 1490 }, { x: 2050, y: 335, minX: 1980, maxX: 2200 }],
    goalX: 2650, goalY: 315
  }
];

const platformerLevelDeck = new Deck([0, 1, 2]);
const platformerFactsDeck = new Deck([
  "¡Los astronautas flotan en el espacio porque allí casi no hay gravedad y usan su traje para respirar!",
  "¡Los cocineros y chefs mezclan ingredientes sanos y deliciosos para alimentar a toda la gente!",
  "¡En las estaciones espaciales los astronautas hacen experimentos científicos para cuidar nuestro planeta Tierra!",
  "¡Antes de cocinar, los chefs siempre se lavan muy bien las manos y se ponen su gorro blanco!"
]);

function startGame4() {
  window.isLevelCompletePause = false;
  if (typeof stopAnimationLoop === "function") stopAnimationLoop();
  else stopActiveLoops();
  clearArcadeInputs();
  const box = document.getElementById("stage-content");
  box.innerHTML = `
    <div class="stage-header">
      <div class="stage-title title-3d-sm">🚀 4. Super Aventura de la Astronauta y el Chef</div>
      <div style="display:flex; gap:8px;">
        <button class="btn-pill btn-pause" onclick="togglePause()">⏸️ Pausa</button>
        <button class="btn-pill btn-menu" onclick="goHome()">🏠 Menú</button>
      </div>
    </div>
    <p style="font-size:1.25rem; color:#fde047; text-align:center; margin-bottom:10px; font-weight:700;">
      🌟 ¡Salta sobre colchonetas trampolín, golpea bloques ?, atraviesa anillos turbo y llega a la Copa Final!
    </p>
    <div class="cards-row" style="max-width:740px; grid-template-columns: repeat(2, 1fr);">
      <div class="animal-card" onclick="launchPlatformer('astronauta')">
        <div class="drawing-frame" style="width:165px; height:165px;">${createRealCardThumbHTML("astronauta")}</div>
        <div class="animal-name">🚀 ASTRONAUTA ESTELAR</div>
        <p style="color:#bae6fd; font-size:0.92rem; margin-top:4px;">Recoge estrellas y planetas ⭐🪐</p>
      </div>
      <div class="animal-card" onclick="launchPlatformer('cocinero')">
        <div class="drawing-frame" style="width:165px; height:165px;">${createRealCardThumbHTML("cocinero")}</div>
        <div class="animal-name">👨‍🍳 CHEF VELOZ</div>
        <p style="color:#bae6fd; font-size:0.92rem; margin-top:4px;">Recoge ricos ingredientes 🍕🥖🍅</p>
      </div>
    </div>
  `;
  RealAudio.playProfessionSound("astronauta");
  speakSequential("¡Súper Aventura de las Profesiones! Elige tu protagonista: la Astronauta Estelar para recoger estrellas, o el Chef Veloz para recoger ingredientes.");
}

function launchPlatformer(hero, isNextLevel = false) {
  window.isLevelCompletePause = false;
  platformerHero = hero || platformerHero;
  if (typeof stopAnimationLoop === "function") stopAnimationLoop();
  else stopActiveLoops();
  clearArcadeInputs();
  const loopToken = ++activeArcadeInstance;

  const lvlIdx = platformerLevelDeck.next();
  const lvl = PLATFORMER_LEVELS[lvlIdx];
  const isAstro = platformerHero === "astronauta";
  const foodIcons = isAstro ? ["⭐", "🪐", "🌙", "✨", "☄️"] : ["🍕", "🥖", "🍅", "🍎", "🧀"];

  const box = document.getElementById("stage-content");
  box.innerHTML = `
    <div class="stage-header">
      <div class="stage-title title-3d-sm">${isAstro ? "🚀" : "👨‍🍳"} 4. Super Aventura — ${lvl.name}</div>
      <div style="display:flex; gap:8px;">
        <button class="btn-pill btn-scores" onclick="startGame4()">🔄 Cambiar Oficio</button>
        <button class="btn-pill btn-pause" onclick="togglePause()">⏸️ Pausa</button>
        <button class="btn-pill btn-menu" onclick="goHome()">🏠 Menú</button>
      </div>
    </div>
    <div style="display:flex; flex-wrap:wrap; gap:12px; align-items:center; justify-content:space-between; width:100%; max-width:1100px; background:rgba(15,23,42,0.88); border:2px solid #fbbf24; padding:6px 16px; border-radius:16px; margin-bottom:6px;">
      <div style="display:flex; gap:14px; align-items:center; font-weight:700; font-size:1.05rem;">
        <span id="plat-lives">❤️❤️❤️</span>
        <span style="color:#fde047;">${foodIcons[0]} ${isAstro ? "Estrellas" : "Ingredientes"}: <strong id="plat-foods">0</strong></span>
        <span style="color:#6ee7b7;">⭐ Puntos: <strong id="plat-score">0</strong></span>
      </div>
      <div id="plat-msg" style="font-size:0.95rem; color:#bae6fd; font-weight:700;">
        ${isAstro ? "🚀 ¡Pulsa SALTAR dos veces para activar tu jetpack espacial!" : "👨‍🍳 ¡Pulsa SALTAR dos veces y recoge todos los ingredientes hasta la copa!"}
      </div>
    </div>
    <canvas id="platCanvas" class="pdi-canvas" width="1100" height="420"></canvas>
    <div class="dpad-center" style="margin-top:6px;">
      <div class="dpad-row" style="gap:16px;">
        <button id="plat-left" class="dpad-btn" style="width:92px;">⬅️</button>
        <button id="plat-right" class="dpad-btn" style="width:92px;">➡️</button>
        <button id="plat-jump" class="dpad-btn" style="width:210px; background:linear-gradient(180deg,#f59e0b,#d97706); border-color:#fef08a; box-shadow:0 4px 0 #92400e; font-size:1.25rem;">🦘 SALTAR / VOLAR</button>
      </div>
    </div>
  `;

  if (!isNextLevel) {
    RealAudio.playProfessionSound(platformerHero);
    speakSequential(`¡Adelante ${isAstro ? "Astronauta" : "Chef"}! Salta en las colchonetas, atraviesa los anillos dorados y llega hasta la copa final.`);
  }

  const canvas = document.getElementById("platCanvas");
  const ctx = canvas.getContext("2d");
  const particles = RealCanvasArt.createParticleSystem();

  const platforms = lvl.platforms.map(p => ({ ...p }));
  const trampolines = lvl.trampolines.map(m => ({ ...m, anim: 0 }));
  const blocks = lvl.blocks.map(b => ({ ...b, hit: false, bump: 0 }));
  const rings = lvl.rings.map(r => ({ ...r, used: false }));
  const enemies = lvl.enemies.map(b => ({ ...b, dir: 1, alive: true }));

  const collectibles = [];
  platforms.forEach((p, idx) => {
    if (idx === 0) {
      for (let i = 0; i < 3; i++) collectibles.push({ x: 190 + i * 55, y: p.y - 42, icon: foodIcons[i % foodIcons.length], got: false });
    } else if (p.x < lvl.goalX - 180) {
      const cnt = Math.min(4, Math.max(2, Math.floor(p.w / 95)));
      for (let i = 0; i < cnt; i++) {
        collectibles.push({
          x: p.x + 55 + i * ((p.w - 110) / Math.max(1, cnt - 1)),
          y: p.y - 44 - (i % 2) * 18,
          icon: foodIcons[(idx + i) % foodIcons.length], got: false
        });
      }
    }
  });
  trampolines.forEach((m, i) => {
    for (let a = -1; a <= 1; a++) collectibles.push({ x: m.x + a * 48, y: m.y - 125 - (a === 0 ? 28 : 0), icon: foodIcons[(i + a + 4) % foodIcons.length], got: false });
  });

  const heroObj = { x: 90, y: 290, vx: 0, vy: 0, facingLeft: false, onGround: false, jumpsLeft: 2, coyoteTimer: 0, boostTimer: 0, invulnTimer: 0, safeX: 90, safeY: 290 };
  let score = 0, foodsGot = 0, lives = 3, camX = 0, levelWon = false, shakeTimer = 0;

  const updateHud = () => {
    const fEl = document.getElementById("plat-foods"), sEl = document.getElementById("plat-score"), lEl = document.getElementById("plat-lives");
    if (fEl) fEl.innerText = foodsGot; if (sEl) sEl.innerText = score;
    if (lEl) lEl.innerText = "❤️".repeat(Math.max(0, lives)) + "🖤".repeat(Math.max(0, 3 - lives));
  };

  function triggerJump() {
    if (isGamePaused || levelWon) return;
    if (heroObj.onGround || heroObj.coyoteTimer > 0) {
      heroObj.vy = isAstro ? -535 : -550; heroObj.onGround = false; heroObj.coyoteTimer = 0; heroObj.jumpsLeft = 1;
      RealAudio.playJump();
      particles.spawn(heroObj.x, heroObj.y + 20, 6, { colors: ["#ffffff", "#bae6fd"], minSpeed: 20, maxSpeed: 80, gravity: 40 });
    } else if (heroObj.jumpsLeft > 0) {
      heroObj.vy = isAstro ? -505 : -490; heroObj.jumpsLeft--;
      RealAudio.playDoubleJump();
      particles.spawn(heroObj.x, heroObj.y + 10, 10, { colors: ["#fde047", "#38bdf8", "#f97316"], shape: "star", minSpeed: 30, maxSpeed: 120, gravity: 30 });
    }
  }

  bindArcadeKeys((k) => { if (k === "arrowup" || k === "w" || k === " ") triggerJump(); });
  bindHoldButton(document.getElementById("plat-left"), "arrowleft");
  bindHoldButton(document.getElementById("plat-right"), "arrowright");
  bindHoldButton(document.getElementById("plat-jump"), "space", triggerJump);

  canvas.addEventListener("pointerdown", (e) => {
    if (e.cancelable) e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width, relY = (e.clientY - rect.top) / rect.height;
    if (relY < 0.65) triggerJump();
    if (relX > 0.55) { heldKeys.add("arrowright"); setTimeout(() => heldKeys.delete("arrowright"), 320); }
    else if (relX < 0.35) { heldKeys.add("arrowleft"); setTimeout(() => heldKeys.delete("arrowleft"), 320); }
  });

  updateHud();
  let elapsed = 0, lastTs = performance.now();

  function loopPlat(now) {
    if (loopToken !== activeArcadeInstance || !document.getElementById("platCanvas")) return;
    const dt = Math.min(0.045, (now - lastTs) / 1000);
    lastTs = now;

    if (!isGamePaused) {
      elapsed += dt;
      if (shakeTimer > 0) shakeTimer = Math.max(0, shakeTimer - dt);

      if (!levelWon) {
        if (heroObj.boostTimer > 0) heroObj.boostTimer = Math.max(0, heroObj.boostTimer - dt);
        if (heroObj.invulnTimer > 0) heroObj.invulnTimer = Math.max(0, heroObj.invulnTimer - dt);
        if (heroObj.coyoteTimer > 0) heroObj.coyoteTimer = Math.max(0, heroObj.coyoteTimer - dt);

        const moveMax = heroObj.boostTimer > 0 ? 440 : 285;
        let moveDir = 0;
        if (heldKeys.has("arrowright") || heldKeys.has("d")) moveDir += 1;
        if (heldKeys.has("arrowleft") || heldKeys.has("a")) moveDir -= 1;

        if (moveDir !== 0) {
          heroObj.vx += (moveDir * moveMax - heroObj.vx) * Math.min(1, dt * 11);
          heroObj.facingLeft = moveDir < 0;
        } else {
          heroObj.vx *= Math.pow(0.004, dt);
          if (Math.abs(heroObj.vx) < 4) heroObj.vx = 0;
        }

        const gravity = isAstro ? (heroObj.vy > 0 ? 790 : 1080) : (heroObj.vy > 0 ? 920 : 1220);
        heroObj.vy = Math.min(540, heroObj.vy + gravity * dt);
        const prevY = heroObj.y;
        heroObj.x = Math.max(28, Math.min(lvl.worldWidth - 36, heroObj.x + heroObj.vx * dt));
        heroObj.y += heroObj.vy * dt;

        heroObj.onGround = false;
        platforms.forEach(p => {
          const withinX = heroObj.x + 18 > p.x && heroObj.x - 18 < p.x + p.w;
          if (withinX && heroObj.vy >= 0 && prevY + 24 <= p.y + 14 && heroObj.y + 24 >= p.y) {
            heroObj.y = p.y - 24; heroObj.vy = 0; heroObj.onGround = true; heroObj.jumpsLeft = 2; heroObj.coyoteTimer = 0.14;
            heroObj.safeX = Math.max(p.x + 40, Math.min(p.x + p.w - 40, heroObj.x)); heroObj.safeY = p.y - 45;
          }
        });

        blocks.forEach(b => {
          if (b.bump > 0) b.bump = Math.max(0, b.bump - dt * 4);
          const overlapX = heroObj.x + 16 > b.x && heroObj.x - 16 < b.x + 44;
          if (overlapX && heroObj.vy < 0 && prevY - 18 >= b.y + 34 && heroObj.y - 18 <= b.y + 46) {
            heroObj.y = b.y + 62; heroObj.vy = 60;
            if (!b.hit) {
              b.hit = true; b.bump = 1; score += 50; recordResult(true); RealAudio.playMysteryBlock();
              particles.spawn(b.x + 22, b.y - 10, 20, { colors: ["#fde047", "#f59e0b", "#38bdf8", "#ffffff"], shape: "star", minSpeed: 70, maxSpeed: 220, gravity: 80 });
              particles.addPopup(b.x + 22, b.y - 22, "⭐ ¡SORPRESA +50!", "#fde047"); updateHud();
            }
          } else if (overlapX && heroObj.vy >= 0 && prevY + 24 <= b.y + 12 && heroObj.y + 24 >= b.y) {
            heroObj.y = b.y - 24; heroObj.vy = 0; heroObj.onGround = true; heroObj.jumpsLeft = 2;
          }
        });

        trampolines.forEach(m => {
          if (m.anim > 0) m.anim = Math.max(0, m.anim - dt * 3);
          if (Math.abs(heroObj.x - m.x) < 34 && heroObj.y + 24 >= m.y - 34 && heroObj.y + 24 <= m.y + 8 && heroObj.vy >= -40) {
            heroObj.vy = -720; heroObj.onGround = false; heroObj.jumpsLeft = 2; m.anim = 1;
            RealAudio.playBounceMushroom();
            particles.spawn(m.x, m.y - 24, 14, { colors: ["#ef4444", "#ffffff", "#fde047"], minSpeed: 50, maxSpeed: 180, gravity: 90 });
            particles.addPopup(m.x, m.y - 45, "¡BOING!", "#fde047");
          }
        });

        rings.forEach(r => {
          if (!r.used && Math.hypot(heroObj.x - r.x, heroObj.y - r.y) < 38) {
            r.used = true; heroObj.boostTimer = 3.2; heroObj.vx = (heroObj.facingLeft ? -1 : 1) * 430; score += 30;
            RealAudio.playSpeedBoost();
            particles.spawn(r.x, r.y, 22, { colors: ["#fde047", "#38bdf8", "#f472b6", "#ffffff"], shape: "star", minSpeed: 80, maxSpeed: 250, gravity: 20 });
            particles.addPopup(r.x, r.y - 22, "⚡ ¡TURBO!", "#38bdf8"); updateHud();
          }
        });

        collectibles.forEach(c => {
          if (!c.got && Math.hypot(heroObj.x - c.x, heroObj.y - c.y) < 34) {
            c.got = true; foodsGot++; score += 15; recordResult(true); RealAudio.playCoinRing();
            particles.spawn(c.x, c.y, 12, { colors: ["#fde047", "#34d399", "#f472b6", "#ffffff"], shape: "star", minSpeed: 40, maxSpeed: 150, gravity: 60 });
            particles.addPopup(c.x, c.y - 14, "+15 ✨", "#fde047"); updateHud();
          }
        });

        enemies.forEach(bt => {
          if (!bt.alive) return;
          bt.x += bt.dir * 75 * dt;
          if (bt.x < bt.minX) { bt.x = bt.minX; bt.dir = 1; }
          if (bt.x > bt.maxX) { bt.x = bt.maxX; bt.dir = -1; }
          if (Math.hypot(heroObj.x - bt.x, heroObj.y - bt.y) < 32) {
            if (heroObj.vy > 40 && heroObj.y < bt.y - 4) {
              bt.alive = false; heroObj.vy = -460; heroObj.jumpsLeft = 2; score += 40; recordResult(true);
              RealAudio.playBounceMushroom();
              particles.spawn(bt.x, bt.y, 18, { colors: ["#f97316", "#fde047", "#ffffff"], shape: "star", minSpeed: 60, maxSpeed: 190, gravity: 90 });
              particles.addPopup(bt.x, bt.y - 18, "¡GENIAL +40!", "#fde047"); updateHud();
            } else if (heroObj.invulnTimer <= 0 && heroObj.boostTimer <= 0) {
              lives = Math.max(1, lives - 1); heroObj.invulnTimer = 2.0; heroObj.vy = -340; heroObj.vx = heroObj.x < bt.x ? -220 : 220;
              shakeTimer = 0.25; RealAudio.playSoftError(); particles.addPopup(heroObj.x, heroObj.y - 24, "¡Salta encima!", "#fca5a5"); updateHud();
            }
          }
        });

        if (heroObj.y > canvas.height + 35) {
          heroObj.x = heroObj.safeX; heroObj.y = heroObj.safeY - 40; heroObj.vx = 0; heroObj.vy = -120; heroObj.invulnTimer = 1.6;
          RealAudio.playDoubleJump(); particles.addPopup(heroObj.x, heroObj.y - 20, "🛟 ¡Rescate!", "#38bdf8");
        }

        if (Math.abs(heroObj.x - lvl.goalX) < 55 && Math.abs(heroObj.y - (lvl.goalY - 50)) < 110) {
          levelWon = true; score += 100; recordResult(true); soundBell(); RealAudio.playProfessionSound(platformerHero); updateHud();
          particles.spawn(lvl.goalX, lvl.goalY - 80, 45, { colors: ["#fde047", "#ef4444", "#38bdf8", "#34d399", "#f472b6"], shape: "star", minSpeed: 80, maxSpeed: 300, gravity: 90 });
          const fact = platformerFactsDeck.next();
          const msgEl = document.getElementById("plat-msg");
          if (msgEl) msgEl.innerText = `🏆 ¡META ALCANZADA! ${fact}`;
          speakSequential(`¡Bravo, llegaste a la copa! ${fact} Pulsa el botón cuando quieras ir al siguiente mundo.`);
          showLevelCompleteOverlay({
            emoji: isAstro ? "🚀" : "👨‍🍳",
            title: "¡Mundo Completado!",
            fact,
            scoreText: `⭐ Puntos: ${score}`,
            nextLabel: "¡Siguiente Mundo!",
            onNext: () => launchPlatformer(platformerHero, true)
          });
        }

        const targetCam = Math.max(0, Math.min(lvl.worldWidth - canvas.width, heroObj.x - canvas.width * 0.34));
        camX += (targetCam - camX) * Math.min(1, dt * 7);
      }

      ctx.save();
      if (shakeTimer > 0) ctx.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8);
      RealCanvasArt.drawPlatformerBackdrop(ctx, canvas.width, canvas.height, camX, elapsed, lvl.theme);

      ctx.save();
      ctx.translate(-camX, 0);
      platforms.forEach(p => RealCanvasArt.drawPlatformBlock(ctx, p.x, p.y, p.w, p.h, !!p.cloud, lvl.theme));
      trampolines.forEach(m => RealCanvasArt.drawBouncyTrampoline(ctx, m.x, m.y, m.anim));
      blocks.forEach(b => RealCanvasArt.drawMysteryBlock(ctx, b.x, b.y, b.hit, b.bump, elapsed));
      rings.forEach(r => RealCanvasArt.drawSpeedRing(ctx, r.x, r.y, elapsed, r.used));
      RealCanvasArt.drawGoalFlag(ctx, lvl.goalX, lvl.goalY, elapsed);

      collectibles.forEach(c => {
        if (c.got) return;
        const bob = Math.sin(elapsed * 4.5 + c.x * 0.03) * 5;
        ctx.save(); ctx.translate(c.x, c.y + bob);
        const halo = ctx.createRadialGradient(0, 0, 3, 0, 0, 22);
        halo.addColorStop(0, "rgba(253, 224, 71, 0.55)"); halo.addColorStop(1, "rgba(253, 224, 71, 0)");
        ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill();
        ctx.font = "30px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(c.icon, 0, 0);
        ctx.restore();
      });

      enemies.forEach(bt => { if (bt.alive) RealCanvasArt.drawConeRobotEnemy(ctx, bt.x, bt.y, bt.dir, elapsed); });
      if (isAstro) RealCanvasArt.drawAnimatedAstronaut(ctx, heroObj.x, heroObj.y, heroObj.vx, heroObj.vy, elapsed, heroObj.facingLeft, heroObj.onGround, heroObj.boostTimer > 0, heroObj.invulnTimer > 0);
      else RealCanvasArt.drawAnimatedChef(ctx, heroObj.x, heroObj.y, heroObj.vx, heroObj.vy, elapsed, heroObj.facingLeft, heroObj.onGround, heroObj.boostTimer > 0, heroObj.invulnTimer > 0);
      particles.updateAndDraw(ctx, dt);
      ctx.restore();

      const progress = Math.max(0, Math.min(1, heroObj.x / lvl.goalX));
      ctx.fillStyle = "rgba(15, 23, 42, 0.55)"; ctx.beginPath(); ctx.roundRect(canvas.width / 2 - 150, 10, 300, 14, 7); ctx.fill();
      const pg = ctx.createLinearGradient(canvas.width / 2 - 150, 0, canvas.width / 2 + 150, 0);
      pg.addColorStop(0, "#38bdf8"); pg.addColorStop(0.5, "#fde047"); pg.addColorStop(1, "#34d399");
      ctx.fillStyle = pg; ctx.beginPath(); ctx.roundRect(canvas.width / 2 - 148, 12, 296 * progress, 10, 5); ctx.fill();
      ctx.font = "14px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(isAstro ? "🚀" : "👨‍🍳", canvas.width / 2 - 146 + 292 * progress, 17);
      ctx.fillText("🏆", canvas.width / 2 + 156, 17);
      ctx.restore();
    }

    activeLoopId = requestAnimationFrame(loopPlat);
  }
  activeLoopId = requestAnimationFrame(loopPlat);
}
