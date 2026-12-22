document.addEventListener("DOMContentLoaded", () => {
  /* -------------------------------------------------------
     1. Mobile Navigation Toggle
     ------------------------------------------------------- */
  const navToggle = document.getElementById("nav-toggle");
  const navLinksWrap = document.getElementById("nav-links");
  const navLinks = Array.from(document.querySelectorAll(".nav-links a.nav-item[href^='#']"));

  if (navToggle && navLinksWrap) {
    navToggle.addEventListener("click", () => {
      const isOpen = navLinksWrap.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });
  }

  /* -------------------------------------------------------
     2. Active Navigation Underline (Click + Scrollspy)
     ------------------------------------------------------- */
  const sections = navLinks
    .map((link) => {
      const id = link.getAttribute("href");
      const target = document.querySelector(id);
      return target ? { id, link, target } : null;
    })
    .filter(Boolean);

  const setActiveNav = (id) => {
    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === id);
    });
  };

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      setActiveNav(link.getAttribute("href"));
      if (navLinksWrap && navLinksWrap.classList.contains("open")) {
        navLinksWrap.classList.remove("open");
        if (navToggle) navToggle.setAttribute("aria-expanded", "false");
      }
    });
  });

  const updateActiveOnScroll = () => {
    if (window.scrollY < 160) {
      setActiveNav("");
      return;
    }

    if (
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 8
    ) {
      setActiveNav("#contact");
      return;
    }

    const scrollPos = window.scrollY + 125;
    let currentId = sections.length ? sections[0].id : "";
    sections.forEach(({ id, target }) => {
      if (target.offsetTop <= scrollPos) {
        currentId = id;
      }
    });

    setActiveNav(currentId);
  };

  window.addEventListener("scroll", updateActiveOnScroll, { passive: true });
  updateActiveOnScroll();

  /* -------------------------------------------------------
     3. Hero Typing Animation (UNCHANGED)
     ------------------------------------------------------- */
  const typedEl = document.getElementById("typed-text");
  if (typedEl) {
    const phrases = [
      "MSc Student in Telecommunications Engineering",
      "IoT & Digital Twin",
      "Edge-Cloud AI | RAG | IoT Security | SDN"
    ];
    let pIdx = 0;
    let cIdx = 0;
    let deleting = false;

    const tick = () => {
      const current = phrases[pIdx];
      typedEl.textContent = deleting
        ? current.slice(0, --cIdx)
        : current.slice(0, ++cIdx);

      let delay = deleting ? 36 : 62;
      if (!deleting && cIdx === current.length) {
        delay = 1750;
        deleting = true;
      } else if (deleting && cIdx === 0) {
        deleting = false;
        pIdx = (pIdx + 1) % phrases.length;
        delay = 360;
      }
      window.setTimeout(tick, delay);
    };

    tick();
  }

  /* -------------------------------------------------------
     4. Hero Telecom Skyline Canvas (Inspired by LinkedIn Banner)
        Sleek City Silhouette, Telecom/5G Towers, Signal Waves,
        Sweeping Fiber Streams & Flowing Binary Data Bits
     ------------------------------------------------------- */
  const initNetworkCanvas = () => {
    const canvas = document.getElementById("hero-canvas");
    if (!canvas || !canvas.getContext) return;

    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let dpr = 1;
    let stars = [];
    let buildings = [];
    let towers = [];
    let arcs = [];
    let packets = [];
    let bits = [];
    let bokeh = [];
    let tGlobal = 0;
    const mouse = { x: -9999, y: -9999 };
    const streamColors = ["#38bdf8", "#22d3ee", "#7dd3fc", "#60a5fa"];

    const buildScene = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.offsetWidth;
      height = canvas.offsetHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Ambient stars in upper sky
      const starCount = Math.min(72, Math.max(28, Math.floor(width / 18)));
      stars = Array.from({ length: starCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height * 0.78,
        r: Math.random() * 1.45 + 0.45,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 1.6 + 0.6
      }));

      // Soft bokeh orbs echoing the glowing skyline backdrop
      bokeh = Array.from({ length: 14 }, (_, i) => ({
        x: i % 2 === 0 ? Math.random() * width * 0.34 : width * (0.66 + Math.random() * 0.34),
        y: height * (0.28 + Math.random() * 0.62),
        r: 18 + Math.random() * 34,
        phase: Math.random() * Math.PI * 2,
        hue: i % 3 === 0 ? "34, 211, 238" : "56, 189, 248"
      }));

      // Sleek background skyscrapers framing left & right flanks (low opacity)
      buildings = [];
      const flankBuild = (startX, endX, dir) => {
        let x = startX;
        while ((dir === 1 && x < endX) || (dir === -1 && x > endX)) {
          const bw = 24 + Math.random() * 30;
          const bx = dir === 1 ? x : x - bw;
          const edgeRatio = dir === 1
            ? 1 - (bx / Math.max(1, endX))
            : (bx - endX) / Math.max(1, startX - endX);
          const bh = height * (0.14 + Math.max(0, edgeRatio) * 0.32 + Math.random() * 0.08);
          const wins = [];
          const cols = Math.floor((bw - 8) / 7);
          const rows = Math.floor((bh - 14) / 10);
          for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
              if (Math.random() > 0.62) {
                wins.push({
                  ox: 5 + c * 7,
                  oy: 8 + r * 10,
                  alpha: 0.14 + Math.random() * 0.32,
                  cyan: Math.random() > 0.35
                });
              }
            }
          }
          buildings.push({ x: bx, y: height - bh, w: bw, h: bh, wins });
          x += dir * (bw + 4 + Math.random() * 8);
        }
      };

      const compact = width < 720;
      if (!compact) {
        flankBuild(-6, width * 0.31, 1);
        flankBuild(width + 6, width * 0.69, -1);
      } else {
        flankBuild(-4, width * 0.28, 1);
        flankBuild(width + 4, width * 0.72, -1);
      }

      // Telecom / 5G signal towers (NO boxy server rectangles)
      if (compact) {
        towers = [
          { x: width * 0.10, baseY: height, h: height * 0.60, wavePhase: 0.0, scale: 0.9 },
          { x: width * 0.22, baseY: height, h: height * 0.42, wavePhase: 0.45, scale: 0.72 },
          { x: width * 0.78, baseY: height, h: height * 0.44, wavePhase: 0.25, scale: 0.72 },
          { x: width * 0.90, baseY: height, h: height * 0.62, wavePhase: 0.7, scale: 0.92 }
        ];
      } else {
        towers = [
          { x: width * 0.065, baseY: height, h: height * 0.67, wavePhase: 0.0, scale: 1.05 },
          { x: width * 0.155, baseY: height, h: height * 0.50, wavePhase: 0.35, scale: 0.85 },
          { x: width * 0.245, baseY: height, h: height * 0.37, wavePhase: 0.65, scale: 0.70 },
          { x: width * 0.755, baseY: height, h: height * 0.38, wavePhase: 0.20, scale: 0.72 },
          { x: width * 0.845, baseY: height, h: height * 0.53, wavePhase: 0.55, scale: 0.88 },
          { x: width * 0.935, baseY: height, h: height * 0.69, wavePhase: 0.80, scale: 1.08 }
        ];
      }

      // Sweeping transmission links between tower beacon tips
      const tip = (idx) => ({
        x: towers[idx].x,
        y: towers[idx].baseY - towers[idx].h
      });

      if (compact) {
        arcs = [
          { a: tip(0), b: tip(1), bend: -32, color: streamColors[0], dashed: false },
          { a: tip(2), b: tip(3), bend: -32, color: streamColors[1], dashed: false },
          { a: tip(0), b: tip(3), bend: -98, color: streamColors[0], dashed: true },
          { a: tip(1), b: tip(2), bend: 56,  color: streamColors[2], dashed: true },
          { a: tip(0), b: tip(2), bend: -58, color: streamColors[3], dashed: false },
          { a: tip(1), b: tip(3), bend: -52, color: streamColors[1], dashed: false }
        ];
      } else {
        arcs = [
          // Local flank links
          { a: tip(0), b: tip(1), bend: -38, color: streamColors[0], dashed: false },
          { a: tip(1), b: tip(2), bend: -28, color: streamColors[1], dashed: false },
          { a: tip(3), b: tip(4), bend: -28, color: streamColors[1], dashed: false },
          { a: tip(4), b: tip(5), bend: -38, color: streamColors[0], dashed: false },
          // Sweeping upper sky bridges framing the headline
          { a: tip(0), b: tip(5), bend: -135, color: streamColors[0], dashed: false },
          { a: tip(0), b: tip(4), bend: -102, color: streamColors[1], dashed: true },
          { a: tip(1), b: tip(5), bend: -96,  color: streamColors[2], dashed: true },
          { a: tip(1), b: tip(4), bend: -68,  color: streamColors[3], dashed: false },
          // Graceful lower glowing fiber arcs sweeping beneath the social icons
          { a: tip(2), b: tip(3), bend: 94,  color: streamColors[1], dashed: false },
          { a: tip(1), b: tip(3), bend: 120, color: streamColors[0], dashed: true },
          { a: tip(2), b: tip(4), bend: 118, color: streamColors[2], dashed: true },
          { a: { x: 0, y: height * 0.90 }, b: tip(2), bend: -42, color: streamColors[3], dashed: false },
          { a: tip(3), b: { x: width, y: height * 0.90 }, bend: -42, color: streamColors[3], dashed: false }
        ];
      }

      // Luminous data packets with glowing comet trails gliding both directions
      packets = [];
      arcs.forEach((arc, idx) => {
        const count = idx >= 4 && idx <= 8 ? 3 : 2;
        for (let k = 0; k < count; k++) {
          packets.push({
            arcIdx: idx,
            progress: (idx * 0.17 + k / count) % 1,
            speed: 0.0024 + ((idx + k) % 4) * 0.00065,
            dir: k % 2 === 0 ? 1 : -1,
            size: k === 0 ? 2.9 : 2.1,
            color: k === 0 ? "#ffffff" : arc.color
          });
        }
      });

      // Subtle floating binary bits (0 / 1) traveling along arcs
      bits = arcs.map((arc, idx) => ({
        arcIdx: idx,
        progress: (idx * 0.29) % 1,
        speed: 0.0017 + (idx % 3) * 0.0005,
        dir: idx % 2 === 0 ? 1 : -1,
        glyph: idx % 2 === 0 ? "1" : "0",
        flipTick: 0
      }));
    };

    const evalQuad = (a, c, b, t) => {
      const inv = 1 - t;
      return {
        x: inv * inv * a.x + 2 * inv * t * c.x + t * t * b.x,
        y: inv * inv * a.y + 2 * inv * t * c.y + t * t * b.y
      };
    };

    const getControl = (arc) => ({
      x: (arc.a.x + arc.b.x) * 0.5,
      y: (arc.a.y + arc.b.y) * 0.5 + arc.bend
    });

    const isInsideCenterText = (x, y) => {
      const cx = width * 0.5;
      const cy = height * 0.49;
      return Math.abs(x - cx) < Math.min(255, width * 0.34) && Math.abs(y - cy) < 92;
    };

    const drawGlow = (x, y, radius, rgb, alpha) => {
      const g = ctx.createRadialGradient(x, y, 1, x, y, radius);
      g.addColorStop(0, `rgba(${rgb}, ${alpha})`);
      g.addColorStop(1, `rgba(${rgb}, 0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    };

    const drawBuildings = () => {
      buildings.forEach((b) => {
        const bg = ctx.createLinearGradient(b.x, b.y, b.x, height);
        bg.addColorStop(0, "rgba(14, 55, 96, 0.55)");
        bg.addColorStop(1, "rgba(6, 17, 36, 0.85)");
        ctx.fillStyle = bg;
        ctx.fillRect(b.x, b.y, b.w, b.h);

        ctx.strokeStyle = "rgba(56, 189, 248, 0.16)";
        ctx.lineWidth = 0.8;
        ctx.strokeRect(b.x, b.y, b.w, b.h);

        b.wins.forEach((w) => {
          ctx.fillStyle = w.cyan
            ? `rgba(125, 211, 252, ${w.alpha})`
            : `rgba(186, 230, 253, ${w.alpha * 0.7})`;
          ctx.fillRect(b.x + w.ox, b.y + w.oy, 3.2, 4.5);
        });
      });
    };

    const drawTower = (tw, time) => {
      const topY = tw.baseY - tw.h;
      const baseHalf = 19 * tw.scale;
      const topHalf = 2.6 * tw.scale;

      // Ambient beacon halo
      const glowPulse = 0.34 + 0.14 * Math.sin(time * 2.6 + tw.wavePhase * 6);
      drawGlow(tw.x, topY, 38 * tw.scale, "56, 189, 248", glowPulse);

      // Pulsing concentric 5G radio waves
      for (let i = 0; i < 3; i++) {
        const p = (time * 0.52 + tw.wavePhase + i / 3) % 1;
        const rr = 8 + p * 44 * tw.scale;
        const alpha = (1 - p) * 0.52;
        ctx.strokeStyle = `rgba(103, 232, 249, ${alpha})`;
        ctx.lineWidth = 1.35 * (1 - p * 0.35);

        ctx.beginPath();
        ctx.arc(tw.x, topY, rr, -Math.PI * 0.88, -Math.PI * 0.12);
        ctx.stroke();

        // Subtle side arcs for realistic omni transmission
        ctx.beginPath();
        ctx.arc(tw.x, topY, rr * 0.82, Math.PI * 0.76, Math.PI * 1.15);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(tw.x, topY, rr * 0.82, -Math.PI * 0.15, Math.PI * 0.24);
        ctx.stroke();
      }

      // Main tapered lattice truss
      ctx.strokeStyle = "rgba(125, 211, 252, 0.72)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(tw.x - topHalf, topY + 6);
      ctx.lineTo(tw.x - baseHalf, tw.baseY);
      ctx.moveTo(tw.x + topHalf, topY + 6);
      ctx.lineTo(tw.x + baseHalf, tw.baseY);
      ctx.stroke();

      // Cross-bracing lattice segments
      const levels = 7;
      ctx.strokeStyle = "rgba(125, 211, 252, 0.38)";
      ctx.lineWidth = 0.95;
      for (let i = 1; i < levels; i++) {
        const f0 = (i - 1) / levels;
        const f1 = i / levels;
        const y0 = topY + 6 + (tw.baseY - (topY + 6)) * f0;
        const y1 = topY + 6 + (tw.baseY - (topY + 6)) * f1;
        const hw0 = topHalf + (baseHalf - topHalf) * f0;
        const hw1 = topHalf + (baseHalf - topHalf) * f1;

        ctx.beginPath();
        ctx.moveTo(tw.x - hw1, y1);
        ctx.lineTo(tw.x + hw1, y1);
        ctx.moveTo(tw.x - hw0, y0);
        ctx.lineTo(tw.x + hw1, y1);
        ctx.moveTo(tw.x + hw0, y0);
        ctx.lineTo(tw.x - hw1, y1);
        ctx.stroke();
      }

      // Sector antenna crossbar & dishes
      ctx.strokeStyle = "rgba(186, 230, 253, 0.85)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(tw.x - 10 * tw.scale, topY + 14);
      ctx.lineTo(tw.x + 10 * tw.scale, topY + 14);
      ctx.moveTo(tw.x, topY + 6);
      ctx.lineTo(tw.x, topY - 4);
      ctx.stroke();

      // Side glowing antenna pods
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(tw.x - 10 * tw.scale - 1.5, topY + 9, 3, 10);
      ctx.fillRect(tw.x + 10 * tw.scale - 1.5, topY + 9, 3, 10);

      // Glowing beacon tip
      ctx.fillStyle = "#e0f2fe";
      ctx.beginPath();
      ctx.arc(tw.x, topY, 3.2 * tw.scale, 0, Math.PI * 2);
      ctx.fill();
    };

    const renderHero = () => {
      ctx.clearRect(0, 0, width, height);
      tGlobal += 0.016;

      // 1. Soft atmospheric horizon glow
      const horizonGlow = ctx.createLinearGradient(0, height * 0.52, 0, height);
      horizonGlow.addColorStop(0, "rgba(14, 165, 233, 0)");
      horizonGlow.addColorStop(1, "rgba(6, 182, 212, 0.16)");
      ctx.fillStyle = horizonGlow;
      ctx.fillRect(0, height * 0.52, width, height * 0.48);

      // 2. Bokeh lights
      bokeh.forEach((bk) => {
        const a = 0.06 + 0.04 * Math.sin(tGlobal * 0.9 + bk.phase);
        drawGlow(bk.x, bk.y, bk.r, bk.hue, a);
      });

      // 3. Twinkling sky stars
      stars.forEach((s) => {
        const a = 0.22 + 0.42 * (0.5 + 0.5 * Math.sin(tGlobal * s.speed + s.phase));
        ctx.fillStyle = `rgba(224, 242, 254, ${a})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // 4. Futuristic glass city skyline silhouettes on the flanks
      drawBuildings();

      // 5. Sweeping multi-layer fiber/data transmission arcs
      arcs.forEach((arc) => {
        const c = getControl(arc);
        // Outer luminous ribbon
        ctx.save();
        ctx.strokeStyle = arc.color;
        ctx.globalAlpha = 0.09;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(arc.a.x, arc.a.y);
        ctx.quadraticCurveTo(c.x, c.y, arc.b.x, arc.b.y);
        ctx.stroke();

        // Crisp core path
        ctx.globalAlpha = arc.dashed ? 0.28 : 0.36;
        ctx.lineWidth = 1.2;
        if (arc.dashed) ctx.setLineDash([5, 6]);
        ctx.beginPath();
        ctx.moveTo(arc.a.x, arc.a.y);
        ctx.quadraticCurveTo(c.x, c.y, arc.b.x, arc.b.y);
        ctx.stroke();
        ctx.restore();
      });

      // 6. Glowing bi-directional comet data packets
      packets.forEach((pk) => {
        const arc = arcs[pk.arcIdx];
        const c = getControl(arc);

        pk.progress += pk.speed * pk.dir;
        if (pk.progress > 1) pk.progress = 0;
        if (pk.progress < 0) pk.progress = 1;

        for (let step = 7; step >= 0; step--) {
          const tt = pk.progress - pk.dir * step * 0.013;
          if (tt < 0 || tt > 1) continue;
          const pos = evalQuad(arc.a, c, arc.b, tt);
          const ratio = 1 - step / 8;
          ctx.fillStyle = pk.color;
          ctx.globalAlpha = step === 0 ? 0.96 : ratio * 0.34;
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, pk.size * (step === 0 ? 1 : ratio * 0.9), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      });

      // 7. Flowing binary data bits (0 / 1) skipping the central headline area
      ctx.font = "600 10px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      bits.forEach((bt) => {
        const arc = arcs[bt.arcIdx];
        const c = getControl(arc);
        bt.progress += bt.speed * bt.dir;
        if (bt.progress > 1) bt.progress = 0;
        if (bt.progress < 0) bt.progress = 1;
        bt.flipTick++;
        if (bt.flipTick % 45 === 0) bt.glyph = Math.random() > 0.5 ? "1" : "0";

        const pos = evalQuad(arc.a, c, arc.b, bt.progress);
        if (isInsideCenterText(pos.x, pos.y)) return;

        ctx.fillStyle = "rgba(186, 230, 253, 0.52)";
        ctx.fillText(bt.glyph, pos.x, pos.y - 7);
      });

      // 8. Interactive soft signal link toward mouse cursor
      if (mouse.x > 0 && mouse.y > 0) {
        towers.forEach((tw) => {
          const topY = tw.baseY - tw.h;
          const dist = Math.hypot(tw.x - mouse.x, topY - mouse.y);
          if (dist < 260) {
            ctx.strokeStyle = `rgba(103, 232, 249, ${0.32 * (1 - dist / 260)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(tw.x, topY);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
          }
        });
      }

      // 9. Telecom towers rendered crisp above skyline & streams
      towers.forEach((tw) => drawTower(tw, tGlobal));

      window.requestAnimationFrame(renderHero);
    };

    const heroSection = canvas.parentElement;
    if (heroSection) {
      heroSection.addEventListener("mousemove", (e) => {
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
      });
      heroSection.addEventListener("mouseleave", () => {
        mouse.x = -9999;
        mouse.y = -9999;
      });
    }

    buildScene();
    renderHero();
    window.addEventListener("resize", buildScene);
  };

  initNetworkCanvas();

  /* -------------------------------------------------------
     5. About Me Living Global Network Globe Canvas
        Continents Dot-Matrix, 14 Global Hubs, Multi-Color
        Data Arcs, Comet Packets & 3 Orbiting Satellites
     ------------------------------------------------------- */
  const globeCanvas = document.getElementById("globe-canvas");
  if (globeCanvas && globeCanvas.getContext) {
    const gCtx = globeCanvas.getContext("2d");
    let gSize = 330;
    let rot = -0.35;
    let time = 0;

    // Subtle background stars inside globe card
    const bgStars = Array.from({ length: 34 }, () => ({
      u: Math.random(),
      v: Math.random(),
      r: 0.6 + Math.random() * 1.1,
      ph: Math.random() * Math.PI * 2
    }));

    // Stylized continent dot patches for a living Earth feel
    const continentPatches = [
      // North America
      [52, -110, 6], [46, -98, 7], [40, -104, 6], [36, -90, 5], [56, -96, 5],
      [42, -78, 5], [30, -100, 4], [22, -102, 3], [60, -120, 4], [50, -122, 3],
      // South America
      [-6, -62, 6], [-16, -54, 6], [-26, -58, 5], [-38, -66, 4], [4, -68, 4],
      [-10, -44, 5], [-22, -46, 4],
      // Europe
      [48, 8, 5], [52, 14, 5], [44, 14, 4], [56, 18, 4], [42, -2, 3], [60, 14, 3],
      [54, -2, 3], [48, 26, 4], [62, 26, 3],
      // Africa
      [24, 10, 6], [16, 20, 7], [8, 22, 6], [0, 22, 6], [-10, 24, 5], [-22, 24, 5],
      [-30, 22, 3], [28, 28, 4], [12, 38, 4],
      // Middle East & Asia
      [34, 40, 5], [26, 46, 5], [40, 58, 6], [54, 62, 7], [56, 88, 8], [46, 98, 7],
      [34, 108, 6], [24, 112, 5], [22, 78, 5], [14, 78, 3], [58, 116, 6], [42, 128, 4],
      [36, 138, 3], [16, 102, 4], [2, 112, 3],
      // Australia
      [-24, 134, 6], [-30, 142, 4], [-22, 124, 4], [-34, 122, 3]
    ];

    const landDots = [];
    continentPatches.forEach(([clat, clon, spread]) => {
      const count = Math.round(spread * 1.4);
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + clat;
        const rad = spread * (0.25 + ((i * 37) % 10) / 10);
        landDots.push({
          lat: clat + Math.sin(ang) * rad * 0.72,
          lon: clon + Math.cos(ang) * rad * 1.05
        });
      }
    });

    // 14 diverse global telecom & research hubs
    const hubs = [
      { lat: 39.3,  lon: 16.2,  major: true  }, // 0: Calabria, Italy
      { lat: 35.5,  lon: 35.8,  major: true  }, // 1: Latakia, Syria
      { lat: 51.5,  lon: -0.1,  major: false }, // 2: London
      { lat: 48.8,  lon: 2.3,   major: false }, // 3: Paris
      { lat: 52.5,  lon: 13.4,  major: false }, // 4: Berlin
      { lat: 40.7,  lon: -74.0, major: true  }, // 5: New York
      { lat: 37.7,  lon: -122.4,major: false }, // 6: San Francisco
      { lat: -23.5, lon: -46.6, major: false }, // 7: Sao Paulo
      { lat: 30.0,  lon: 31.2,  major: false }, // 8: Cairo
      { lat: -26.2, lon: 28.0,  major: false }, // 9: Johannesburg
      { lat: 25.2,  lon: 55.3,  major: true  }, // 10: Dubai
      { lat: 19.0,  lon: 72.8,  major: false }, // 11: Mumbai
      { lat: 1.3,   lon: 103.8, major: false }, // 12: Singapore
      { lat: 35.7,  lon: 139.7, major: true  }, // 13: Tokyo
      { lat: -33.8, lon: 151.2, major: false }  // 14: Sydney
    ];

    // Diverse multi-color global network connections
    const arcColors = ["#38bdf8", "#2dd4bf", "#60a5fa", "#22d3ee"];
    const links = [
      [0, 1], [0, 2], [0, 3], [0, 4], [0, 8], [0, 5],
      [1, 10], [1, 8], [2, 5], [3, 7], [5, 6], [5, 7],
      [6, 13], [8, 9], [9, 11], [10, 11], [11, 12],
      [12, 13], [12, 14], [13, 14], [4, 10], [7, 9]
    ];

    const orbits = [
      { tilt: -0.36, rx: 1.28, ry: 0.36, speed: 0.68, phase: 0.0,  color: "#e0f2fe" },
      { tilt:  0.52, rx: 1.22, ry: 0.30, speed: -0.52, phase: 2.1, color: "#67e8f9" },
      { tilt:  1.15, rx: 1.30, ry: 0.25, speed: 0.44, phase: 4.2,  color: "#5eead4" }
    ];

    const setupGlobeSize = () => {
      const parentWidth = globeCanvas.parentElement
        ? globeCanvas.parentElement.clientWidth
        : 330;
      gSize = Math.max(230, Math.min(330, parentWidth));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      globeCanvas.width = gSize * dpr;
      globeCanvas.height = gSize * dpr;
      gCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const project = (latDeg, lonDeg, yaw, R, cx, cy, tiltX = 0.28) => {
      const lat = (latDeg * Math.PI) / 180;
      const lon = (lonDeg * Math.PI) / 180 + yaw;
      const x0 = Math.cos(lat) * Math.sin(lon);
      const y0 = Math.sin(lat);
      const z0 = Math.cos(lat) * Math.cos(lon);
      const y1 = y0 * Math.cos(tiltX) - z0 * Math.sin(tiltX);
      const z1 = y0 * Math.sin(tiltX) + z0 * Math.cos(tiltX);
      return {
        x: cx + x0 * R,
        y: cy - y1 * R,
        nx: x0,
        ny: y1,
        z: z1
      };
    };

    const renderGlobe = () => {
      const cx = gSize / 2;
      const cy = gSize / 2;
      const R = gSize * 0.355;

      gCtx.clearRect(0, 0, gSize, gSize);

      // 1. Twinkling background starfield
      bgStars.forEach((st) => {
        const a = 0.18 + 0.4 * (0.5 + 0.5 * Math.sin(time * 2.1 + st.ph));
        gCtx.fillStyle = `rgba(224, 242, 254, ${a})`;
        gCtx.beginPath();
        gCtx.arc(st.u * gSize, st.v * gSize, st.r, 0, Math.PI * 2);
        gCtx.fill();
      });

      // 2. Vibrant outer atmospheric halo
      const halo = gCtx.createRadialGradient(cx, cy, R * 0.72, cx, cy, R * 1.46);
      halo.addColorStop(0, "rgba(34, 211, 238, 0.32)");
      halo.addColorStop(0.55, "rgba(56, 189, 248, 0.14)");
      halo.addColorStop(1, "rgba(56, 189, 248, 0)");
      gCtx.fillStyle = halo;
      gCtx.beginPath();
      gCtx.arc(cx, cy, R * 1.46, 0, Math.PI * 2);
      gCtx.fill();

      // 3. Globe ocean sphere
      const sphereGrad = gCtx.createRadialGradient(
        cx - R * 0.30,
        cy - R * 0.32,
        R * 0.10,
        cx,
        cy,
        R
      );
      sphereGrad.addColorStop(0, "rgba(14, 165, 233, 0.52)");
      sphereGrad.addColorStop(0.45, "rgba(30, 64, 175, 0.68)");
      sphereGrad.addColorStop(1, "rgba(7, 19, 48, 0.94)");
      gCtx.fillStyle = sphereGrad;
      gCtx.beginPath();
      gCtx.arc(cx, cy, R, 0, Math.PI * 2);
      gCtx.fill();

      gCtx.strokeStyle = "rgba(103, 232, 249, 0.5)";
      gCtx.lineWidth = 1.4;
      gCtx.stroke();

      // 4. Fine lat/lon graticule grid
      for (let lat = -60; lat <= 60; lat += 30) {
        gCtx.beginPath();
        let started = false;
        for (let lon = 0; lon <= 360; lon += 6) {
          const p = project(lat, lon, rot, R, cx, cy);
          if (p.z > -0.1) {
            if (!started) {
              gCtx.moveTo(p.x, p.y);
              started = true;
            } else {
              gCtx.lineTo(p.x, p.y);
            }
          } else {
            started = false;
          }
        }
        gCtx.strokeStyle = "rgba(125, 211, 252, 0.15)";
        gCtx.lineWidth = 0.7;
        gCtx.stroke();
      }
      for (let lon = 0; lon < 360; lon += 30) {
        gCtx.beginPath();
        let started = false;
        for (let lat = -90; lat <= 90; lat += 6) {
          const p = project(lat, lon, rot, R, cx, cy);
          if (p.z > -0.1) {
            if (!started) {
              gCtx.moveTo(p.x, p.y);
              started = true;
            } else {
              gCtx.lineTo(p.x, p.y);
            }
          } else {
            started = false;
          }
        }
        gCtx.strokeStyle = "rgba(125, 211, 252, 0.15)";
        gCtx.lineWidth = 0.7;
        gCtx.stroke();
      }

      // 5. Dot-matrix glowing landmasses
      landDots.forEach((d) => {
        const p = project(d.lat, d.lon, rot, R * 0.995, cx, cy);
        if (p.z <= 0.02) return;
        gCtx.fillStyle = `rgba(103, 232, 249, ${0.18 + 0.34 * p.z})`;
        gCtx.beginPath();
        gCtx.arc(p.x, p.y, 1.3, 0, Math.PI * 2);
        gCtx.fill();
      });

      // 6. Projected hubs & multi-colored network arcs with bi-directional data streams
      const projected = hubs.map((h) => project(h.lat, h.lon, rot, R, cx, cy));

      links.forEach(([i, j], idx) => {
        const a = projected[i];
        const b = projected[j];
        if (a.z < -0.12 && b.z < -0.12) return;

        const mx = a.nx + b.nx;
        const my = a.ny + b.ny;
        const mz = a.z + b.z;
        const mLen = Math.hypot(mx, my, mz) || 1;
        const lift = 1.24 + (idx % 3) * 0.07;
        const ctrlX = cx + (mx / mLen) * R * lift;
        const ctrlY = cy - (my / mLen) * R * lift;
        const col = arcColors[idx % arcColors.length];
        const vis = Math.max(0.18, Math.min(1, (Math.max(a.z, b.z) + 0.25)));

        gCtx.save();
        gCtx.strokeStyle = col;
        gCtx.globalAlpha = 0.42 * vis;
        gCtx.lineWidth = 1.15;
        gCtx.beginPath();
        gCtx.moveTo(a.x, a.y);
        gCtx.quadraticCurveTo(ctrlX, ctrlY, b.x, b.y);
        gCtx.stroke();

        // Moving glowing data pulse with short fading tail
        const dir = idx % 2 === 0 ? 1 : -1;
        let baseT = (time * (0.28 + (idx % 4) * 0.07) + idx * 0.19) % 1;
        if (dir === -1) baseT = 1 - baseT;

        for (let s = 4; s >= 0; s--) {
          const tt = baseT - dir * s * 0.028;
          if (tt < 0 || tt > 1) continue;
          const inv = 1 - tt;
          const px = inv * inv * a.x + 2 * inv * tt * ctrlX + tt * tt * b.x;
          const py = inv * inv * a.y + 2 * inv * tt * ctrlY + tt * tt * b.y;
          gCtx.fillStyle = s === 0 ? "#ffffff" : col;
          gCtx.globalAlpha = (s === 0 ? 0.96 : (1 - s / 5) * 0.55) * vis;
          gCtx.beginPath();
          gCtx.arc(px, py, s === 0 ? 2.3 : 1.5, 0, Math.PI * 2);
          gCtx.fill();
        }
        gCtx.restore();
      });

      // 7. Pulsing global hubs
      projected.forEach((p, idx) => {
        if (p.z < -0.02) return;
        const h = hubs[idx];
        const alpha = 0.42 + 0.58 * Math.max(0, p.z);

        if (h.major) {
          for (let rIdx = 0; rIdx < 2; rIdx++) {
            const pulse = (time * 0.75 + idx * 0.23 + rIdx * 0.5) % 1;
            const ringR = 3.5 + pulse * 12;
            gCtx.beginPath();
            gCtx.arc(p.x, p.y, ringR, 0, Math.PI * 2);
            gCtx.strokeStyle = idx % 2 === 0
              ? `rgba(103, 232, 249, ${(1 - pulse) * 0.75})`
              : `rgba(94, 234, 212, ${(1 - pulse) * 0.75})`;
            gCtx.lineWidth = 1.1;
            gCtx.stroke();
          }
        }

        gCtx.beginPath();
        gCtx.arc(p.x, p.y, h.major ? 3.5 : 2.3, 0, Math.PI * 2);
        gCtx.fillStyle = h.major ? `rgba(224, 242, 254, ${alpha})` : `rgba(125, 211, 252, ${alpha})`;
        gCtx.fill();
      });

      // 8. Three tilted orbital rings with satellites & faint light trails
      orbits.forEach((orb) => {
        const rx = R * orb.rx;
        const ry = R * orb.ry;

        gCtx.save();
        gCtx.translate(cx, cy);
        gCtx.rotate(orb.tilt);
        gCtx.beginPath();
        gCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        gCtx.setLineDash([3, 5]);
        gCtx.strokeStyle = "rgba(186, 230, 253, 0.26)";
        gCtx.lineWidth = 0.9;
        gCtx.stroke();
        gCtx.setLineDash([]);

        const ang = time * orb.speed + orb.phase;
        for (let step = 5; step >= 0; step--) {
          const ta = ang - Math.sign(orb.speed) * step * 0.1;
          const sx = Math.cos(ta) * rx;
          const sy = Math.sin(ta) * ry;
          gCtx.globalAlpha = step === 0 ? 1 : (1 - step / 6) * 0.35;
          gCtx.fillStyle = orb.color;
          gCtx.beginPath();
          gCtx.arc(sx, sy, step === 0 ? 3.0 : 1.7, 0, Math.PI * 2);
          gCtx.fill();
        }
        gCtx.restore();
      });

      rot += 0.0046;
      time += 0.016;
      window.requestAnimationFrame(renderGlobe);
    };

    setupGlobeSize();
    renderGlobe();
    window.addEventListener("resize", setupGlobeSize);
  }

  /* -------------------------------------------------------
     6. Project Details Modal (Auto-Syncs Image From Card)
     ------------------------------------------------------- */
  const openModal = (modalId, triggerEl) => {
    const modal = document.getElementById(modalId);
    if (!modal) return;

    if (triggerEl) {
      const card = triggerEl.closest(".project-card");
      const cardImg = card ? card.querySelector(".project-visual img") : null;
      const modalImg = modal.querySelector(".project-modal-diagram img");
      if (cardImg && modalImg) {
        modalImg.src = cardImg.currentSrc || cardImg.getAttribute("src");
        if (cardImg.alt) modalImg.alt = cardImg.alt;
      }
    }

    modal.hidden = false;
    document.body.style.overflow = "hidden";
  };

  const closeModal = (backdrop) => {
    backdrop.hidden = true;
    document.body.style.overflow = "";
  };

  document.querySelectorAll("[data-open-modal]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      openModal(trigger.getAttribute("data-open-modal"), trigger);
    });
  });

  document.querySelectorAll(".project-modal-backdrop").forEach((backdrop) => {
    backdrop.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(backdrop));
    });

    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeModal(backdrop);
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      document
        .querySelectorAll(".project-modal-backdrop:not([hidden])")
        .forEach((backdrop) => closeModal(backdrop));
    }
  });

  /* -------------------------------------------------------
     7. Copy Email Button
     ------------------------------------------------------- */
  const copyBtn = document.getElementById("copy-email-btn");
  if (copyBtn) {
    const originalLabel = copyBtn.textContent.trim();
    copyBtn.addEventListener("click", async () => {
      const email = copyBtn.getAttribute("data-email") || "rima.kasem234@gmail.com";
      try {
        await navigator.clipboard.writeText(email);
        copyBtn.textContent = "Email Copied!";
        window.setTimeout(() => {
          copyBtn.textContent = originalLabel;
        }, 2000);
      } catch {
        const temp = document.createElement("textarea");
        temp.value = email;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand("copy");
        temp.remove();
        copyBtn.textContent = "Email Copied!";
        window.setTimeout(() => {
          copyBtn.textContent = originalLabel;
        }, 2000);
      }
    });
  }
});
