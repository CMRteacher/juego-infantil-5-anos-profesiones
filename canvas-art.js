// ============================================================================
// REAL CANVAS ART — Infantil 5 Años: Mundo de Profesiones
// Gráficos animados en Canvas 2D: camión de bomberos, llamas animadas,
// ciudad viva, furgoneta de correos, avioneta del piloto, astronauta, chef,
// vehículos voladores del cielo y ruleta luminosa de feria.
// ============================================================================

const RealCanvasArt = (() => {

  function createParticleSystem() {
    const particles = [];
    const popups = [];

    function spawn(x, y, count, opts = {}) {
      const colors = opts.colors || ["#fde047", "#38bdf8", "#34d399", "#f472b6"];
      for (let i = 0; i < count; i++) {
        const ang = opts.angle !== undefined
          ? opts.angle + (Math.random() - 0.5) * (opts.spread || Math.PI * 2)
          : Math.random() * Math.PI * 2;
        const spd = (opts.minSpeed || 40) + Math.random() * ((opts.maxSpeed || 190) - (opts.minSpeed || 40));
        particles.push({
          x, y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd + (opts.vyBias || 0),
          r: (opts.minR || 3) + Math.random() * ((opts.maxR || 8) - (opts.minR || 3)),
          life: 0,
          maxLife: (opts.minLife || 0.35) + Math.random() * ((opts.maxLife || 0.75) - (opts.minLife || 0.35)),
          color: colors[Math.floor(Math.random() * colors.length)],
          gravity: opts.gravity ?? 120,
          shape: opts.shape || "circle",
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 6
        });
      }
    }

    function addPopup(x, y, text, color = "#fde047") {
      popups.push({ x, y, text, color, life: 0, maxLife: 1.05 });
    }

    function updateAndDraw(ctx, dt) {
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) { particles.splice(i, 1); continue; }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += p.gravity * dt;
        p.vx *= 0.97;
        p.rot += p.vrot * dt;
        const alpha = Math.max(0, 1 - p.life / p.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.shape === "star") {
          drawStarPath(ctx, 0, 0, 5, p.r * 1.35, p.r * 0.55);
          ctx.fill();
        } else if (p.shape === "droplet") {
          ctx.beginPath();
          ctx.ellipse(0, 0, p.r * 1.3, p.r * 0.75, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === "smoke") {
          const grow = 1 + (p.life / p.maxLife) * 1.4;
          ctx.beginPath();
          ctx.arc(0, 0, p.r * grow, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.r * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      for (let i = popups.length - 1; i >= 0; i--) {
        const pop = popups[i];
        pop.life += dt;
        if (pop.life >= pop.maxLife) { popups.splice(i, 1); continue; }
        const t = pop.life / pop.maxLife;
        const yOff = -48 * (1 - Math.pow(1 - t, 2));
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - Math.pow(t, 1.8));
        ctx.font = "bold 24px 'Righteous', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.lineWidth = 5;
        ctx.strokeStyle = "rgba(15, 23, 42, 0.85)";
        ctx.strokeText(pop.text, pop.x, pop.y + yOff);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, pop.x, pop.y + yOff);
        ctx.restore();
      }
    }

    return { spawn, addPopup, updateAndDraw };
  }

  function drawStarPath(ctx, cx, cy, spikes, outerR, innerR) {
    let rot = (Math.PI / 2) * 3;
    const step = Math.PI / spikes;
    ctx.beginPath();
    ctx.moveTo(cx, cy - outerR);
    for (let i = 0; i < spikes; i++) {
      ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
      rot += step;
      ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
      rot += step;
    }
    ctx.closePath();
  }

  // ==========================================================================
  // 1. ARTICULATED FIRE TRUCK (Juego 1: El Bombero al Rescate)
  // ==========================================================================
  function drawAnimatedFireTruck(ctx, x, y, vx, vy, time, hurtFlash = false) {
    const face = vx < -12 ? -1 : 1;
    const bounce = Math.hypot(vx, vy) > 15 ? Math.sin(time * 18) * 1.6 : Math.sin(time * 4) * 0.8;
    const sirenOn = Math.floor(time * 8) % 2 === 0;

    ctx.save();
    ctx.translate(x, y + bounce);

    // Subtle beacon halo
    const halo = ctx.createRadialGradient(0, -10, 6, 0, -4, 48);
    halo.addColorStop(0, hurtFlash ? "rgba(239,68,68,0.55)" : (sirenOn ? "rgba(56,189,248,0.34)" : "rgba(239,68,68,0.3)"));
    halo.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(0, -2, 48, 0, Math.PI * 2); ctx.fill();

    ctx.scale(face, 1);

    // Ground shadow
    ctx.fillStyle = "rgba(15, 23, 42, 0.35)";
    ctx.beginPath(); ctx.ellipse(0, 22, 34, 8, 0, 0, Math.PI * 2); ctx.fill();

    // Truck red body
    const bGrad = ctx.createLinearGradient(0, -18, 0, 18);
    bGrad.addColorStop(0, "#ef4444");
    bGrad.addColorStop(1, "#991b1b");
    ctx.fillStyle = bGrad;
    ctx.beginPath();
    ctx.roundRect(-30, -12, 46, 28, 7);
    ctx.fill();

    // Cab front
    ctx.fillStyle = "#dc2626";
    ctx.beginPath();
    ctx.roundRect(12, -16, 20, 32, [6, 10, 6, 4]);
    ctx.fill();
    ctx.strokeStyle = "#fef08a";
    ctx.lineWidth = 2;
    ctx.strokeRect(-28, 2, 58, 4);

    // Cab windshield
    ctx.fillStyle = "#bae6fd";
    ctx.beginPath();
    ctx.roundRect(16, -12, 13, 12, 3);
    ctx.fill();

    // Golden ladder on roof
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-28, -17); ctx.lineTo(10, -17);
    ctx.moveTo(-28, -22); ctx.lineTo(10, -22);
    for (let lx = -24; lx <= 8; lx += 8) {
      ctx.moveTo(lx, -17); ctx.lineTo(lx, -22);
    }
    ctx.stroke();

    // Flashing roof siren
    ctx.fillStyle = sirenOn ? "#38bdf8" : "#facc15";
    ctx.beginPath(); ctx.roundRect(16, -24, 10, 8, 4); ctx.fill();

    // Headlight beam
    ctx.fillStyle = "rgba(254, 240, 138, 0.55)";
    ctx.beginPath();
    ctx.moveTo(32, 6); ctx.lineTo(52, 0); ctx.lineTo(52, 16); ctx.lineTo(32, 12);
    ctx.closePath(); ctx.fill();

    // Wheels
    [-16, 18].forEach(wx => {
      ctx.fillStyle = "#0f172a";
      ctx.beginPath(); ctx.arc(wx, 17, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#cbd5e1";
      ctx.beginPath(); ctx.arc(wx, 17, 4.5, 0, Math.PI * 2); ctx.fill();
    });

    ctx.restore();
  }

  // Animated Fire target (Juego 1)
  function drawAnimatedFire(ctx, x, y, time) {
    const flicker = Math.sin(time * 12 + x) * 4;
    const pulse = 26 + Math.sin(time * 6) * 4;
    ctx.save();
    ctx.translate(x, y);

    // Friendly target ring
    ctx.strokeStyle = "rgba(253, 224, 71, 0.55)";
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(0, 2, pulse, 0, Math.PI * 2); ctx.stroke();

    // Outer glow
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 34);
    g.addColorStop(0, "rgba(249, 115, 22, 0.7)");
    g.addColorStop(1, "rgba(249, 115, 22, 0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.fill();

    // Outer red-orange flame
    ctx.fillStyle = "#ea580c";
    ctx.beginPath();
    ctx.moveTo(-18, 12);
    ctx.quadraticCurveTo(-22, -6, -4 + flicker * 0.4, -26 - Math.abs(flicker));
    ctx.quadraticCurveTo(8, -12, 10, -22 + flicker * 0.5);
    ctx.quadraticCurveTo(22, -4, 18, 12);
    ctx.quadraticCurveTo(0, 22, -18, 12);
    ctx.closePath(); ctx.fill();

    // Inner bright yellow flame
    ctx.fillStyle = "#fde047";
    ctx.beginPath();
    ctx.moveTo(-10, 12);
    ctx.quadraticCurveTo(-11, -2, 0 + flicker * 0.3, -15);
    ctx.quadraticCurveTo(11, -2, 10, 12);
    ctx.quadraticCurveTo(0, 18, -10, 12);
    ctx.closePath(); ctx.fill();

    ctx.restore();
  }

  function drawCityObstacle(ctx, obs, time) {
    const cx = obs.x + obs.w / 2;
    const cy = obs.y + obs.h / 2;
    ctx.save();
    ctx.translate(cx, cy);

    ctx.fillStyle = "rgba(15, 23, 42, 0.28)";
    ctx.beginPath(); ctx.ellipse(0, obs.h * 0.42, obs.w * 0.44, 11, 0, 0, Math.PI * 2); ctx.fill();

    if (obs.type === "tree") {
      const sway = Math.sin(time * 2 + obs.x * 0.04) * 2;
      ctx.fillStyle = "#78350f";
      ctx.fillRect(-7, 12, 14, 28);
      ctx.fillStyle = "#16a34a";
      ctx.beginPath(); ctx.arc(sway, -4, 28, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#22c55e";
      ctx.beginPath(); ctx.arc(-10 + sway, -12, 17, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#4ade80";
      ctx.beginPath(); ctx.arc(10 + sway, -14, 14, 0, Math.PI * 2); ctx.fill();
    } else if (obs.type === "building") {
      ctx.fillStyle = "#3b82f6";
      ctx.beginPath(); ctx.roundRect(-34, -34, 68, 70, 8); ctx.fill();
      ctx.strokeStyle = "#1e3a8a"; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = "#fde047";
      for (let r = -22; r <= 12; r += 17) {
        for (let c = -22; c <= 14; c += 22) {
          ctx.fillRect(c, r, 12, 11);
        }
      }
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(-8, 18, 16, 18);
    } else {
      // Friendly orange roadwork cone / barrier
      ctx.fillStyle = "#334155";
      ctx.beginPath(); ctx.roundRect(-30, 14, 60, 14, 5); ctx.fill();
      ctx.fillStyle = "#f97316";
      ctx.beginPath(); ctx.moveTo(-22, 16); ctx.lineTo(-7, -26); ctx.lineTo(7, -26); ctx.lineTo(22, 16); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.moveTo(-14, -4); ctx.lineTo(14, -4); ctx.lineTo(11, -13); ctx.lineTo(-11, -13); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-19, 10); ctx.lineTo(19, 10); ctx.lineTo(16, 3); ctx.lineTo(-16, 3); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }

  function drawDaylightCityBg(ctx, w, h, time, clouds) {
    // Sunny sky + warm park/avenue surface for firefighter truck
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#1e3a8a");
    sky.addColorStop(0.28, "#0284c7");
    sky.addColorStop(0.55, "#334155");
    sky.addColorStop(1, "#1e293b");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Friendly lane markings across the city map
    ctx.fillStyle = "rgba(51, 65, 85, 0.72)";
    ctx.fillRect(0, 0, w, h);
    // Green park patches
    ctx.fillStyle = "rgba(22, 163, 74, 0.25)";
    ctx.fillRect(0, 0, w, 46);
    ctx.fillRect(0, h - 46, w, 46);

    ctx.strokeStyle = "rgba(253, 224, 71, 0.42)";
    ctx.lineWidth = 4;
    ctx.setLineDash([28, 22]);
    ctx.beginPath();
    ctx.moveTo(0, h * 0.34); ctx.lineTo(w, h * 0.34);
    ctx.moveTo(0, h * 0.67); ctx.lineTo(w, h * 0.67);
    ctx.stroke();
    ctx.setLineDash([]);

    // Soft drifting sky shadows
    ctx.fillStyle = "rgba(255, 255, 255, 0.06)";
    (clouds || []).forEach(cl => {
      const cx = (cl.x + time * cl.spd) % (w + 180) - 90;
      ctx.beginPath(); ctx.ellipse(cx, cl.y, cl.r, cl.r * 0.45, 0, 0, Math.PI * 2); ctx.fill();
    });
  }

  // ==========================================================================
  // 2. MAIL CARRIER VAN / SCOOTER (Juego 2: Comecocos del Cartero)
  // ==========================================================================
  function drawAnimatedMailVan(ctx, x, y, angle, time, powered = false, invuln = false) {
    if (invuln && Math.floor(time * 16) % 2 === 0) return;
    ctx.save();
    ctx.translate(x, y);

    if (powered) {
      const aura = ctx.createRadialGradient(0, 0, 6, 0, 0, 34);
      aura.addColorStop(0, "rgba(253, 224, 71, 0.72)");
      aura.addColorStop(0.6, "rgba(56, 189, 248, 0.28)");
      aura.addColorStop(1, "rgba(253, 224, 71, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.fill();
    }

    const cosA = Math.cos(angle);
    ctx.rotate(angle);
    if (cosA < 0) ctx.scale(1, -1);

    // Little yellow postal van
    ctx.fillStyle = powered ? "#fef08a" : "#facc15";
    ctx.beginPath(); ctx.roundRect(-18, -12, 36, 22, 6); ctx.fill();
    ctx.strokeStyle = "#0284c7"; ctx.lineWidth = 2.4; ctx.stroke();

    // Windshield
    ctx.fillStyle = "#bae6fd";
    ctx.beginPath(); ctx.roundRect(6, -9, 9, 10, 2); ctx.fill();

    // Little blue envelope icon on side
    ctx.fillStyle = "#2563eb";
    ctx.fillRect(-13, -5, 14, 10);
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-13, -5); ctx.lineTo(-6, 1); ctx.lineTo(1, -5); ctx.stroke();

    // Wheels
    ctx.fillStyle = "#0f172a";
    ctx.beginPath(); ctx.arc(-9, 11, 4.5, 0, Math.PI * 2); ctx.arc(9, 11, 4.5, 0, Math.PI * 2); ctx.fill();

    ctx.restore();
  }

  function drawCityChaser(ctx, x, y, angle, color, time, scared = false, blinking = false) {
    const wobble = Math.sin(time * 12) * 1.8;
    const radius = 19;
    ctx.save();
    ctx.translate(x, y + (scared ? 0 : wobble * 0.5));

    const baseCol = scared ? (blinking ? "#f8fafc" : "#2563eb") : color;
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, radius + 10);
    glow.addColorStop(0, scared ? "rgba(56,189,248,0.45)" : "rgba(239,68,68,0.35)");
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(0, 0, radius + 10, 0, Math.PI * 2); ctx.fill();

    if (scared) {
      ctx.translate(wobble, 0);
      ctx.fillStyle = baseCol;
      ctx.beginPath(); ctx.arc(0, -2, radius - 1, Math.PI, 0, false);
      ctx.lineTo(radius - 1, radius - 3);
      for (let i = 3; i >= -3; i--) ctx.lineTo((i / 3) * (radius - 1), radius - 3 + (i % 2 === 0 ? 4 : -2));
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = blinking ? "#1e293b" : "#ffffff";
      ctx.beginPath(); ctx.arc(-6, -4, 3.5, 0, Math.PI * 2); ctx.arc(6, -4, 3.5, 0, Math.PI * 2); ctx.fill();
    } else {
      // Cute mischievous storm-puff chaser
      ctx.fillStyle = baseCol;
      ctx.beginPath();
      ctx.arc(-8, 2, 11, 0, Math.PI * 2);
      ctx.arc(8, 2, 11, 0, Math.PI * 2);
      ctx.arc(0, -6, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.arc(-5, -2, 4.5, 0, Math.PI * 2); ctx.arc(6, -2, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#0f172a";
      ctx.beginPath(); ctx.arc(-4 + Math.cos(angle) * 1.5, -2, 2.2, 0, Math.PI * 2);
      ctx.arc(7 + Math.cos(angle) * 1.5, -2, 2.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawMailParcel(ctx, x, y, palette, time, isSuper = false) {
    const pulse = 1 + Math.sin(time * (isSuper ? 7 : 3.5)) * (isSuper ? 0.16 : 0.08);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(pulse, pulse);

    if (isSuper) {
      // Golden Express Star Stamp!
      const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, 28);
      halo.addColorStop(0, "rgba(253, 224, 71, 0.85)");
      halo.addColorStop(1, "rgba(253, 224, 71, 0)");
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(0, 0, 28, 0, Math.PI * 2); ctx.fill();
      ctx.rotate(time * 1.6);
      ctx.fillStyle = "#fde047";
      drawStarPath(ctx, 0, 0, 5, 16, 7);
      ctx.fill();
      ctx.strokeStyle = "#d97706"; ctx.lineWidth = 2; ctx.stroke();
    } else {
      // Cute postal envelope / parcel
      const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, 22);
      halo.addColorStop(0, "rgba(255, 255, 255, 0.45)");
      halo.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = palette ? palette.petal : "#ffffff";
      ctx.beginPath(); ctx.roundRect(-14, -10, 28, 20, 4); ctx.fill();
      ctx.strokeStyle = "#0f172a"; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.strokeStyle = palette ? palette.center : "#ef4444";
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-13, -9); ctx.lineTo(0, 2); ctx.lineTo(13, -9); ctx.stroke();
      ctx.fillStyle = "#facc15";
      ctx.beginPath(); ctx.arc(0, 2, 3.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // ==========================================================================
  // 3. PILOT'S FRIENDLY AIRPLANE (Juego 3: Sumas y Restas del Piloto)
  // ==========================================================================
  function drawAnimatedAirplane(ctx, x, y, vx, vy, time, facingLeft = false) {
    const pitch = Math.max(-0.28, Math.min(0.28, vy * 0.0014));
    ctx.save();
    ctx.translate(x, y);
    if (facingLeft) ctx.scale(-1, 1);
    ctx.rotate(facingLeft ? -pitch : pitch);

    // Exhaust puff trail
    ctx.fillStyle = "rgba(255,255,255,0.45)";
    ctx.beginPath();
    ctx.arc(-44, Math.sin(time * 10) * 2, 6, 0, Math.PI * 2);
    ctx.arc(-56, Math.cos(time * 9) * 3, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Tail fin
    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.moveTo(-26, -2); ctx.lineTo(-40, -20); ctx.lineTo(-28, -20); ctx.lineTo(-14, -2);
    ctx.closePath(); ctx.fill();

    // Fuselage
    const fGrad = ctx.createLinearGradient(0, -14, 0, 14);
    fGrad.addColorStop(0, "#facc15");
    fGrad.addColorStop(1, "#f97316");
    ctx.fillStyle = fGrad;
    ctx.beginPath(); ctx.ellipse(0, 0, 32, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#b91c1c"; ctx.lineWidth = 2; ctx.stroke();

    // Red stripe
    ctx.fillStyle = "#dc2626";
    ctx.fillRect(-24, 1, 48, 4.5);

    // Pilot goggles cockpit
    ctx.fillStyle = "#bae6fd";
    ctx.beginPath(); ctx.arc(4, -10, 9, Math.PI, 0, false); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#92400e";
    ctx.beginPath(); ctx.arc(3, -12, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath(); ctx.arc(6, -12, 2.5, 0, Math.PI * 2); ctx.fill();

    // Wing
    ctx.fillStyle = "#ef4444";
    ctx.beginPath(); ctx.roundRect(-12, 4, 24, 9, 5); ctx.fill();

    // Spinning front propeller blur!
    ctx.fillStyle = "#1e293b";
    ctx.beginPath(); ctx.arc(33, 0, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(226, 232, 240, 0.72)";
    ctx.beginPath(); ctx.ellipse(36, 0, 3.5, 18 + Math.sin(time * 40) * 4, 0, 0, Math.PI * 2); ctx.fill();

    ctx.restore();
  }

  function drawVolumetricCloud(ctx, x, y, text, time, highlight = false) {
    const bob = Math.sin(time * 2.4 + x * 0.01) * 3.5;
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.fillStyle = "rgba(12, 74, 110, 0.25)";
    ctx.beginPath(); ctx.ellipse(4, 16, 60, 22, 0, 0, Math.PI * 2); ctx.fill();
    const puffs = [
      { cx: -34, cy: 4, r: 24 }, { cx: 34, cy: 4, r: 24 },
      { cx: -16, cy: -12, r: 28 }, { cx: 16, cy: -10, r: 26 }, { cx: 0, cy: 5, r: 30 }
    ];
    ctx.fillStyle = "#cbd5e1";
    puffs.forEach(p => { ctx.beginPath(); ctx.arc(p.cx, p.cy + 4, p.r, 0, Math.PI * 2); ctx.fill(); });
    const cGrad = ctx.createLinearGradient(0, -36, 0, 28);
    cGrad.addColorStop(0, "#ffffff"); cGrad.addColorStop(0.75, "#f1f5f9"); cGrad.addColorStop(1, "#bae6fd");
    ctx.fillStyle = cGrad;
    puffs.forEach(p => { ctx.beginPath(); ctx.arc(p.cx, p.cy, p.r - 1.5, 0, Math.PI * 2); ctx.fill(); });
    if (highlight) {
      ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, 0, 56, 30, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.font = "bold 38px 'Righteous', sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.lineWidth = 5; ctx.strokeStyle = "rgba(255, 255, 255, 0.95)";
    ctx.strokeText(String(text), 0, 3);
    ctx.fillStyle = "#0f172a";
    ctx.fillText(String(text), 0, 3);
    ctx.restore();
  }

  function drawCitySkyBg(ctx, w, h, time, scrollX = 0) {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#0284c7"); sky.addColorStop(0.55, "#38bdf8"); sky.addColorStop(1, "#fef08a");
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);

    const sx = w - 120, sy = 75;
    const sunHalo = ctx.createRadialGradient(sx, sy, 14, sx, sy, 125);
    sunHalo.addColorStop(0, "rgba(254, 249, 195, 0.95)");
    sunHalo.addColorStop(0.35, "rgba(253, 224, 71, 0.35)");
    sunHalo.addColorStop(1, "rgba(253, 224, 71, 0)");
    ctx.fillStyle = sunHalo; ctx.beginPath(); ctx.arc(sx, sy, 125, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fef08a"; ctx.beginPath(); ctx.arc(sx, sy, 28, 0, Math.PI * 2); ctx.fill();

    // Soft clouds
    ctx.fillStyle = "rgba(255,255,255,0.45)";
    for (let i = 0; i < 4; i++) {
      const cx = ((i * 330 - scrollX * 0.14) % (w + 260) + (w + 260)) % (w + 260) - 130;
      const cy = 58 + (i % 2) * 52;
      ctx.beginPath(); ctx.ellipse(cx, cy, 68, 20, 0, 0, Math.PI * 2);
      ctx.ellipse(cx - 26, cy - 8, 34, 16, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 26, cy - 6, 36, 15, 0, 0, Math.PI * 2); ctx.fill();
    }

    // Parallax colorful city skyline!
    const bColors = ["#1e3a8a", "#0369a1", "#0f766e", "#334155"];
    const bShift = (scrollX * 0.35) % 440;
    for (let rep = -1; rep < 4; rep++) {
      const bx = rep * 440 - bShift;
      const specs = [
        { dx: 0, w: 68, h: 110, c: 0 }, { dx: 76, w: 54, h: 155, c: 1 },
        { dx: 138, w: 80, h: 95, c: 2 }, { dx: 226, w: 60, h: 135, c: 3 },
        { dx: 294, w: 72, h: 120, c: 1 }, { dx: 374, w: 58, h: 85, c: 0 }
      ];
      specs.forEach(sp => {
        ctx.fillStyle = bColors[sp.c];
        ctx.globalAlpha = 0.55;
        ctx.fillRect(bx + sp.dx, h - sp.h, sp.w, sp.h);
        ctx.fillStyle = "#fef08a";
        ctx.globalAlpha = 0.32;
        for (let wy = h - sp.h + 14; wy < h - 18; wy += 22) {
          for (let wx = bx + sp.dx + 10; wx < bx + sp.dx + sp.w - 12; wx += 18) {
            ctx.fillRect(wx, wy, 8, 10);
          }
        }
      });
      ctx.globalAlpha = 1;
    }
  }

  // ==========================================================================
  // 4. CARNIVAL GOLD ROULETTE WHEEL RENDERER
  // ==========================================================================
  function drawCarnivalWheel(canvas, list, statsMap, angleInRad, sliceColors, lightTick = 0) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const outerR = cx - 4;
    const wheelR = cx - 18;
    const numSlices = list.length;
    const sliceAngle = (Math.PI * 2) / numSlices;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const rimGrad = ctx.createRadialGradient(cx, cy, wheelR, cx, cy, outerR);
    rimGrad.addColorStop(0, "#78350f"); rimGrad.addColorStop(0.5, "#f59e0b"); rimGrad.addColorStop(1, "#92400e");
    ctx.fillStyle = rimGrad; ctx.beginPath(); ctx.arc(cx, cy, outerR, 0, Math.PI * 2); ctx.fill();

    for (let b = 0; b < 24; b++) {
      const ba = (b / 24) * Math.PI * 2;
      const lit = (b + lightTick) % 2 === 0;
      ctx.fillStyle = lit ? "#fef08a" : "#78350f";
      ctx.beginPath(); ctx.arc(cx + Math.cos(ba) * (outerR - 7), cy + Math.sin(ba) * (outerR - 7), lit ? 3.8 : 2.8, 0, Math.PI * 2); ctx.fill();
    }

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angleInRad);
    list.forEach((name, i) => {
      const startAngle = i * sliceAngle;
      const endAngle = (i + 1) * sliceAngle;
      const st = statsMap[name];
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, wheelR, startAngle, endAngle); ctx.closePath();
      ctx.fillStyle = (st && st.participated) ? "#1e293b" : sliceColors[i % sliceColors.length];
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = 1.6; ctx.stroke();

      ctx.save();
      ctx.rotate(startAngle + sliceAngle / 2);
      ctx.textAlign = "right";
      ctx.fillStyle = (st && st.participated) ? "#64748b" : "#ffffff";
      ctx.font = "bold 11px Fredoka, sans-serif";
      ctx.shadowColor = "rgba(0,0,0,0.55)"; ctx.shadowBlur = 3;
      ctx.fillText(name, wheelR - 14, 4);
      ctx.restore();

      ctx.fillStyle = "#fef08a";
      ctx.beginPath(); ctx.arc(Math.cos(startAngle) * (wheelR - 3), Math.sin(startAngle) * (wheelR - 3), 2.8, 0, Math.PI * 2); ctx.fill();
    });

    const hubGrad = ctx.createRadialGradient(-4, -4, 2, 0, 0, 22);
    hubGrad.addColorStop(0, "#fef9c3"); hubGrad.addColorStop(0.5, "#f59e0b"); hubGrad.addColorStop(1, "#92400e");
    ctx.fillStyle = hubGrad; ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.restore();
  }

  // ==========================================================================
  // 5. LIVING BACKGROUND SKY VEHICLES (Professions theme!)
  // ==========================================================================
  function drawSkyFlyerVehicle(ctx, x, y, scale, kind, time, dir = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir * scale, scale);
    ctx.globalAlpha = 0.85;

    if (kind === "rocket") {
      ctx.rotate(0.18);
      ctx.fillStyle = "#f97316";
      ctx.beginPath(); ctx.moveTo(-22, -4); ctx.lineTo(-34 - Math.sin(time * 24) * 5, 0); ctx.lineTo(-22, 4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath(); ctx.ellipse(0, 0, 22, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ef4444";
      ctx.beginPath(); ctx.moveTo(15, -7); ctx.lineTo(29, 0); ctx.lineTo(15, 7); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath(); ctx.arc(4, 0, 4.5, 0, Math.PI * 2); ctx.fill();
    } else if (kind === "balloon") {
      ctx.fillStyle = "#ec4899";
      ctx.beginPath(); ctx.arc(0, -10, 18, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#facc15";
      ctx.beginPath(); ctx.ellipse(0, -10, 9, 18, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#78350f"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(-6, 7); ctx.lineTo(-5, 16); ctx.moveTo(6, 7); ctx.lineTo(5, 16); ctx.stroke();
      ctx.fillStyle = "#92400e";
      ctx.fillRect(-7, 16, 14, 9);
    } else if (kind === "helicopter") {
      ctx.fillStyle = "#ef4444";
      ctx.beginPath(); ctx.ellipse(0, 0, 18, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(-28, -3, 16, 5);
      ctx.fillStyle = "#bae6fd";
      ctx.beginPath(); ctx.arc(8, -2, 7, -Math.PI * 0.6, Math.PI * 0.5); ctx.fill();
      ctx.strokeStyle = "#fef08a"; ctx.lineWidth = 3;
      const rLen = 22 + Math.sin(time * 36) * 8;
      ctx.beginPath(); ctx.moveTo(-rLen, -13); ctx.lineTo(rLen, -13); ctx.stroke();
    } else {
      // Friendly yellow airplane
      ctx.fillStyle = "#facc15";
      ctx.beginPath(); ctx.ellipse(0, 0, 20, 7.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ef4444";
      ctx.beginPath(); ctx.moveTo(-16, -2); ctx.lineTo(-24, -12); ctx.lineTo(-15, -12); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.roundRect(-7, 3, 16, 6, 3); ctx.fill();
    }
    ctx.restore();
  }

  // ==========================================================================
  // 6. PLATFORMER HEROES & WORLDS (Juego 4: Astronauta y Chef)
  // ==========================================================================
  function drawAnimatedAstronaut(ctx, x, y, vx, vy, time, facingLeft, onGround, speedBoost = false, invuln = false) {
    if (invuln && Math.floor(time * 16) % 2 === 0) return;
    const run = onGround && Math.abs(vx) > 20 ? Math.sin(time * 16) : 0;
    ctx.save();
    ctx.translate(x, y);
    if (speedBoost) {
      const aura = ctx.createRadialGradient(0, 0, 6, 0, 0, 38);
      aura.addColorStop(0, "rgba(253,224,71,0.7)"); aura.addColorStop(1, "rgba(56,189,248,0)");
      ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(0, 0, 38, 0, Math.PI * 2); ctx.fill();
    }
    if (facingLeft) ctx.scale(-1, 1);

    // Jetpack + flame when jumping!
    ctx.fillStyle = "#94a3b8";
    ctx.beginPath(); ctx.roundRect(-18, -8, 12, 22, 4); ctx.fill();
    if (!onGround) {
      ctx.fillStyle = "#f97316";
      ctx.beginPath(); ctx.moveTo(-17, 14); ctx.lineTo(-12, 28 + Math.sin(time * 32) * 5); ctx.lineTo(-7, 14); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#fde047";
      ctx.beginPath(); ctx.moveTo(-15, 14); ctx.lineTo(-12, 22); ctx.lineTo(-9, 14); ctx.closePath(); ctx.fill();
    }

    // Boots
    ctx.strokeStyle = "#0284c7"; ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-4, 14); ctx.lineTo(-4 + run * 8, 24);
    ctx.moveTo(6, 14); ctx.lineTo(6 - run * 8, 24); ctx.stroke();

    // Spacesuit body
    ctx.fillStyle = "#f8fafc";
    ctx.beginPath(); ctx.roundRect(-10, -4, 22, 21, 8); ctx.fill();
    ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#ef4444"; ctx.fillRect(-3, 2, 10, 6);

    // Helmet + golden visor
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(1, -13, 14, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#f59e0b";
    ctx.beginPath(); ctx.ellipse(5, -13, 9, 7.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.65)";
    ctx.beginPath(); ctx.ellipse(2, -16, 4, 2, -0.4, 0, Math.PI * 2); ctx.fill();

    // Antenna
    ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-4, -26); ctx.lineTo(-6, -34); ctx.stroke();
    ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(-6, -35, 3, 0, Math.PI * 2); ctx.fill();

    ctx.restore();
  }

  function drawAnimatedChef(ctx, x, y, vx, vy, time, facingLeft, onGround, speedBoost = false, invuln = false) {
    if (invuln && Math.floor(time * 16) % 2 === 0) return;
    const run = onGround && Math.abs(vx) > 20 ? Math.sin(time * 18) : 0;
    ctx.save();
    ctx.translate(x, y);
    if (speedBoost) {
      const aura = ctx.createRadialGradient(0, 0, 6, 0, 0, 38);
      aura.addColorStop(0, "rgba(253,224,71,0.7)"); aura.addColorStop(1, "rgba(239,68,68,0)");
      ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(0, 0, 38, 0, Math.PI * 2); ctx.fill();
    }
    if (facingLeft) ctx.scale(-1, 1);

    // Boots
    ctx.strokeStyle = "#1e293b"; ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-4, 14); ctx.lineTo(-4 + run * 9, 24);
    ctx.moveTo(6, 14); ctx.lineTo(6 - run * 9, 24); ctx.stroke();

    // White chef jacket + red neckerchief
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.roundRect(-12, -4, 24, 21, 8); ctx.fill();
    ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#ef4444";
    ctx.beginPath(); ctx.moveTo(-8, -3); ctx.lineTo(8, -3); ctx.lineTo(0, 6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#0f172a";
    ctx.beginPath(); ctx.arc(-4, 9, 1.8, 0, Math.PI * 2); ctx.arc(4, 9, 1.8, 0, Math.PI * 2); ctx.fill();

    // Wooden spoon!
    ctx.strokeStyle = "#92400e"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(10, 4); ctx.lineTo(25, -8); ctx.stroke();
    ctx.fillStyle = "#d97706";
    ctx.beginPath(); ctx.ellipse(27, -10, 6, 4.5, -0.6, 0, Math.PI * 2); ctx.fill();

    // Cheerful face
    ctx.fillStyle = "#fed7aa";
    ctx.beginPath(); ctx.arc(1, -11, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#0f172a";
    ctx.beginPath(); ctx.arc(-2, -12, 2, 0, Math.PI * 2); ctx.arc(6, -12, 2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#7c2d12"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(2, -9, 4.5, 0.2, Math.PI - 0.2); ctx.stroke();

    // Tall puffed white chef toque!
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.roundRect(-9, -29, 20, 11, 3); ctx.fill();
    ctx.beginPath();
    ctx.arc(-6, -32, 7.5, 0, Math.PI * 2);
    ctx.arc(2, -35, 8.5, 0, Math.PI * 2);
    ctx.arc(9, -31, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#e2e8f0"; ctx.lineWidth = 1.5; ctx.stroke();

    ctx.restore();
  }

  function drawPlatformerBackdrop(ctx, w, h, camX, time, theme = "city") {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    if (theme === "space") {
      sky.addColorStop(0, "#0f172a"); sky.addColorStop(0.55, "#1e1b4b"); sky.addColorStop(1, "#312e81");
    } else if (theme === "kitchen") {
      sky.addColorStop(0, "#0ea5e9"); sky.addColorStop(0.5, "#f472b6"); sky.addColorStop(1, "#fef08a");
    } else {
      sky.addColorStop(0, "#0284c7"); sky.addColorStop(0.58, "#38bdf8"); sky.addColorStop(1, "#dcfce7");
    }
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);

    if (theme === "space") {
      // Twinkling stars & friendly planet!
      for (let i = 0; i < 45; i++) {
        const sx = ((i * 97 - camX * 0.08) % w + w) % w;
        const sy = (i * 53) % (h * 0.72);
        const a = 0.35 + 0.65 * Math.abs(Math.sin(time * 2 + i));
        ctx.fillStyle = `rgba(254, 249, 195, ${a})`;
        ctx.beginPath(); ctx.arc(sx, sy, 1.5 + (i % 3) * 0.8, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = "#f59e0b";
      ctx.beginPath(); ctx.arc(w - 150, 95, 42, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(253,224,71,0.55)"; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.ellipse(w - 150, 95, 72, 16, -0.25, 0, Math.PI * 2); ctx.stroke();
    } else {
      // Sun + parallax clouds
      ctx.fillStyle = "#fef08a";
      ctx.beginPath(); ctx.arc(w - 120, 70, 28, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.68)";
      for (let i = 0; i < 6; i++) {
        const cx = ((i * 290 - camX * 0.14) % (w + 280) + (w + 280)) % (w + 280) - 140;
        const cy = 54 + (i % 3) * 44;
        ctx.beginPath(); ctx.ellipse(cx, cy, 56, 19, 0, 0, Math.PI * 2);
        ctx.ellipse(cx - 24, cy - 8, 28, 15, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + 22, cy - 6, 30, 15, 0, 0, Math.PI * 2); ctx.fill();
      }
      // Parallax city silhouettes
      const shift = (camX * 0.3) % 440;
      ctx.fillStyle = theme === "kitchen" ? "rgba(190,24,93,0.22)" : "rgba(15,23,42,0.22)";
      for (let r = -1; r < 4; r++) {
        const bx = r * 440 - shift;
        ctx.fillRect(bx, h - 120, 70, 120);
        ctx.fillRect(bx + 80, h - 170, 62, 170);
        ctx.fillRect(bx + 152, h - 105, 86, 105);
        ctx.fillRect(bx + 248, h - 145, 76, 145);
        ctx.fillRect(bx + 334, h - 115, 92, 115);
      }
    }
  }

  function drawPlatformBlock(ctx, x, y, w, h, isCloud = false, theme = "city") {
    ctx.save();
    if (isCloud) {
      const grad = ctx.createLinearGradient(x, y, x, y + h);
      grad.addColorStop(0, theme === "space" ? "#67e8f9" : "#ffffff");
      grad.addColorStop(1, theme === "space" ? "#0284c7" : "#bae6fd");
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.roundRect(x, y, w, h, 16); ctx.fill();
      ctx.strokeStyle = theme === "space" ? "#e0f2fe" : "#38bdf8"; ctx.lineWidth = 3; ctx.stroke();
    } else {
      const body = ctx.createLinearGradient(x, y, x, y + h);
      if (theme === "space") { body.addColorStop(0, "#64748b"); body.addColorStop(1, "#334155"); }
      else if (theme === "kitchen") { body.addColorStop(0, "#d97706"); body.addColorStop(1, "#92400e"); }
      else { body.addColorStop(0, "#64748b"); body.addColorStop(1, "#334155"); }
      ctx.fillStyle = body;
      ctx.beginPath(); ctx.roundRect(x, y + 6, w, h - 6, [6, 6, 14, 14]); ctx.fill();

      // Top cap
      const topGrad = ctx.createLinearGradient(x, y, x, y + 18);
      if (theme === "space") { topGrad.addColorStop(0, "#e2e8f0"); topGrad.addColorStop(1, "#94a3b8"); }
      else if (theme === "kitchen") { topGrad.addColorStop(0, "#fde047"); topGrad.addColorStop(1, "#f59e0b"); }
      else { topGrad.addColorStop(0, "#4ade80"); topGrad.addColorStop(1, "#16a34a"); }
      ctx.fillStyle = topGrad;
      ctx.beginPath(); ctx.roundRect(x - 2, y, w + 4, 16, 10); ctx.fill();
      ctx.strokeStyle = "rgba(15,23,42,0.45)"; ctx.lineWidth = 2; ctx.stroke();
    }
    ctx.restore();
  }

  function drawBouncyTrampoline(ctx, x, y, bounceAnim = 0) {
    const sq = 1 + Math.sin(bounceAnim * Math.PI) * 0.28;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sq, 2 - sq);
    ctx.fillStyle = "#334155";
    ctx.fillRect(-24, -14, 8, 16); ctx.fillRect(16, -14, 8, 16);
    ctx.fillStyle = "#ef4444";
    ctx.beginPath(); ctx.roundRect(-28, -24, 56, 14, 7); ctx.fill();
    ctx.strokeStyle = "#fde047"; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(0, -17, 4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawMysteryBlock(ctx, x, y, hit = false, bump = 0, time = 0) {
    const yOff = -Math.sin(bump * Math.PI) * 14;
    ctx.save();
    ctx.translate(x, y + yOff);
    const grad = ctx.createLinearGradient(0, 0, 0, 44);
    if (hit) { grad.addColorStop(0, "#94a3b8"); grad.addColorStop(1, "#64748b"); }
    else { grad.addColorStop(0, "#fde047"); grad.addColorStop(1, "#d97706"); }
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.roundRect(0, 0, 44, 44, 10); ctx.fill();
    ctx.strokeStyle = hit ? "#475569" : "#fffbeb"; ctx.lineWidth = 3; ctx.stroke();
    if (!hit) {
      const pulse = 1 + Math.sin(time * 5) * 0.08;
      ctx.save(); ctx.translate(22, 23); ctx.scale(pulse, pulse);
      ctx.fillStyle = "#ffffff"; ctx.font = "bold 28px 'Righteous', sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.strokeStyle = "#92400e"; ctx.lineWidth = 4;
      ctx.strokeText("?", 0, 0); ctx.fillText("?", 0, 0);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawSpeedRing(ctx, x, y, time, used = false) {
    if (used) return;
    const scaleX = 0.45 + Math.abs(Math.cos(time * 4.5)) * 0.55;
    ctx.save();
    ctx.translate(x, y);
    const glow = ctx.createRadialGradient(0, 0, 6, 0, 0, 34);
    glow.addColorStop(0, "rgba(253,224,71,0.5)"); glow.addColorStop(1, "rgba(253,224,71,0)");
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.fill();
    ctx.scale(scaleX, 1);
    ctx.strokeStyle = "#fde047"; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  function drawConeRobotEnemy(ctx, x, y, dir, time) {
    const leg = Math.sin(time * 14) * 3;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir >= 0 ? 1 : -1, 1);
    ctx.fillStyle = "#f97316";
    ctx.beginPath(); ctx.moveTo(-16, 4); ctx.lineTo(-6, -24); ctx.lineTo(6, -24); ctx.lineTo(16, 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.moveTo(-11, -8); ctx.lineTo(11, -8); ctx.lineTo(9, -15); ctx.lineTo(-9, -15); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#0f172a";
    ctx.beginPath(); ctx.arc(4, -3, 3, 0, Math.PI * 2); ctx.arc(-4, -3, 3, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#fef08a"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-7, 3); ctx.lineTo(-7 + leg, 10); ctx.moveTo(6, 3); ctx.lineTo(6 - leg, 10); ctx.stroke();
    ctx.restore();
  }

  function drawGoalFlag(ctx, x, y, time) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "#facc15"; ctx.fillRect(-4, -145, 8, 145);
    ctx.fillStyle = "#fde047"; drawStarPath(ctx, 0, -155, 5, 16, 7); ctx.fill();
    const wave = Math.sin(time * 6) * 6;
    const fGrad = ctx.createLinearGradient(4, -138, 72, -100);
    fGrad.addColorStop(0, "#ef4444"); fGrad.addColorStop(0.35, "#facc15");
    fGrad.addColorStop(0.7, "#10b981"); fGrad.addColorStop(1, "#38bdf8");
    ctx.fillStyle = fGrad;
    ctx.beginPath();
    ctx.moveTo(4, -140); ctx.quadraticCurveTo(38, -146 + wave, 74, -132 + wave);
    ctx.lineTo(74, -96 + wave); ctx.quadraticCurveTo(38, -108 + wave, 4, -100);
    ctx.closePath(); ctx.fill();
    // Trophy base
    ctx.fillStyle = "#f59e0b";
    ctx.beginPath(); ctx.roundRect(-24, -16, 48, 16, 6); ctx.fill();
    ctx.font = "32px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "bottom";
    ctx.fillText("🏆", 0, -14);
    ctx.restore();
  }

  return {
    createParticleSystem,
    drawAnimatedFireTruck,
    drawAnimatedFire,
    drawCityObstacle,
    drawDaylightCityBg,
    drawAnimatedMailVan,
    drawCityChaser,
    drawMailParcel,
    drawAnimatedAirplane,
    drawVolumetricCloud,
    drawCitySkyBg,
    drawCarnivalWheel,
    drawSkyFlyerVehicle,
    drawAnimatedAstronaut,
    drawAnimatedChef,
    drawPlatformerBackdrop,
    drawPlatformBlock,
    drawBouncyTrampoline,
    drawMysteryBlock,
    drawSpeedRing,
    drawConeRobotEnemy,
    drawGoalFlag
  };
})();
