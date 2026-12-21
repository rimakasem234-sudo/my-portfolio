document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* --------------------------------------------
   * 1. Mobile Nav, Navbar Scroll & Scroll-to-Top
   * -------------------------------------------- */
  const navbar = document.getElementById("navbar");
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");
  const scrollTopBtn = document.getElementById("scrollTop");

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(open));
    });
    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  const onScroll = () => {
    const y = window.scrollY;
    if (navbar) navbar.classList.toggle("scrolled", y > 24);
    if (scrollTopBtn) scrollTopBtn.classList.toggle("visible", y > 420);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* --------------------------------------------
   * 2. Hero Typing Effect (without UI/UX phrase)
   * -------------------------------------------- */
  const typedEl = document.getElementById("typedText");
  const phrases = [
    "IoT & Digital Twin Researcher",
    "Edge-Cloud AI | RAG | IoT Security | SDN",
    "MSc Student in Telecommunications Engineering"
  ];

  if (typedEl) {
    if (prefersReducedMotion) {
      typedEl.textContent = phrases[0];
    } else {
      let phraseIdx = 0;
      let charIdx = 0;
      let deleting = false;

      const tick = () => {
        const current = phrases[phraseIdx];
        if (!deleting) {
          charIdx++;
          typedEl.textContent = current.slice(0, charIdx);
          if (charIdx === current.length) {
            deleting = true;
            setTimeout(tick, 1850);
            return;
          }
          setTimeout(tick, 48);
        } else {
          charIdx--;
          typedEl.textContent = current.slice(0, charIdx);
          if (charIdx === 0) {
            deleting = false;
            phraseIdx = (phraseIdx + 1) % phrases.length;
            setTimeout(tick, 320);
            return;
          }
          setTimeout(tick, 24);
        }
      };
      tick();
    }
  }

  /* --------------------------------------------
   * 3. Copy DOI / Copy Email Toast Feedback
   * -------------------------------------------- */
  const toast = document.getElementById("toast");
  let toastTimer = null;
  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2300);
  };

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.getAttribute("data-copy");
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        showToast("Copied: " + value);
      } catch {
        const tmp = document.createElement("textarea");
        tmp.value = value;
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand("copy");
        document.body.removeChild(tmp);
        showToast("Copied: " + value);
      }
    });
  });

  /* --------------------------------------------
   * 4. Hero Canvas: LinkedIn-style Telecom / Edge-Cloud
   *    Animated Network (Towers + Cloud + Servers + Flowing Data)
   * -------------------------------------------- */
  const heroCanvas = document.getElementById("hero-canvas");
  if (heroCanvas) {
    const ctx = heroCanvas.getContext("2d");
    let w = 0;
    let h = 0;
    let dpr = 1;
    let time = 0;

    // Ambient background particles
    const stars = Array.from({ length: 48 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.9 + Math.random() * 1.6,
      alpha: 0.16 + Math.random() * 0.36,
      phase: Math.random() * Math.PI * 2
    }));

    // Data packets traveling bi-directionally along indexed links
    const packets = Array.from({ length: 28 }, (_, i) => ({
      linkIdx: i % 11,
      t: Math.random(),
      speed: 0.0028 + Math.random() * 0.0038,
      dir: Math.random() > 0.5 ? 1 : -1,
      size: 2.2 + Math.random() * 2.1,
      color: i % 3 === 0 ? "#ffffff" : i % 2 === 0 ? "#7dd3fc" : "#38bdf8"
    }));

    const resizeHero = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = heroCanvas.clientWidth;
      h = heroCanvas.clientHeight;
      heroCanvas.width = w * dpr;
      heroCanvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const bezierPoint = (p0, cp, p1, t) => {
      const u = 1 - t;
      return {
        x: u * u * p0.x + 2 * u * t * cp.x + t * t * p1.x,
        y: u * u * p0.y + 2 * u * t * cp.y + t * t * p1.y
      };
    };

    const drawServerRacks = () => {
      const baseX = Math.max(24, w * 0.045);
      const baseY = h * 0.86;
      const racks = [
        { dx: 0, rw: 34, rh: 112 },
        { dx: 44, rw: 38, rh: 146 },
        { dx: 92, rw: 32, rh: 96 }
      ];
      racks.forEach((rack, ri) => {
        const x = baseX + rack.dx;
        const y = baseY - rack.rh;
        ctx.fillStyle = "rgba(10, 32, 82, 0.55)";
        ctx.strokeStyle = "rgba(56, 189, 248, 0.34)";
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.roundRect(x, y, rack.rw, rack.rh, 4);
        ctx.fill();
        ctx.stroke();

        const rows = Math.floor(rack.rh / 18);
        for (let r = 0; r < rows; r++) {
          const ly = y + 12 + r * 16;
          ctx.fillStyle = "rgba(56, 189, 248, 0.14)";
          ctx.fillRect(x + 6, ly, rack.rw - 12, 6);
          const pulse = 0.35 + 0.65 * Math.abs(Math.sin(time * 1.9 + ri * 1.7 + r * 0.9));
          ctx.fillStyle = r % 3 === 0 ? `rgba(125, 211, 252, ${pulse})` : `rgba(56, 189, 248, ${pulse * 0.85})`;
          ctx.beginPath();
          ctx.arc(x + 10, ly + 3, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    };

    const drawSkyline = () => {
      const baseY = h * 0.92;
      const buildings = [
        [0.64, 0.025, 0.11], [0.67, 0.032, 0.17], [0.71, 0.022, 0.09],
        [0.74, 0.036, 0.21], [0.785, 0.026, 0.14], [0.82, 0.032, 0.24],
        [0.86, 0.028, 0.16], [0.90, 0.034, 0.12], [0.945, 0.04, 0.18],
        [0.14, 0.024, 0.07], [0.17, 0.03, 0.11], [0.205, 0.02, 0.06]
      ];
      ctx.fillStyle = "rgba(8, 28, 72, 0.45)";
      buildings.forEach(([xf, wf, hf]) => {
        const bx = w * xf;
        const bw = w * wf;
        const bh = h * hf;
        ctx.fillRect(bx, baseY - bh, bw, bh);
        ctx.strokeStyle = "rgba(56, 189, 248, 0.14)";
        ctx.lineWidth = 1;
        ctx.strokeRect(bx, baseY - bh, bw, bh);
      });
    };

    const drawTower = (tx, baseY, towerH, phaseOffset) => {
      const topY = baseY - towerH;
      const baseHalf = towerH * 0.19;
      const topHalf = towerH * 0.045;

      ctx.strokeStyle = "rgba(125, 211, 252, 0.56)";
      ctx.lineWidth = 1.4;
      // Outer legs
      ctx.beginPath();
      ctx.moveTo(tx - baseHalf, baseY);
      ctx.lineTo(tx - topHalf, topY + 18);
      ctx.lineTo(tx + topHalf, topY + 18);
      ctx.lineTo(tx + baseHalf, baseY);
      ctx.stroke();

      // Cross braces
      const levels = 5;
      ctx.strokeStyle = "rgba(56, 189, 248, 0.34)";
      ctx.lineWidth = 1;
      for (let i = 1; i <= levels; i++) {
        const frac1 = (i - 1) / levels;
        const frac2 = i / levels;
        const y1 = baseY - frac1 * (towerH - 18);
        const y2 = baseY - frac2 * (towerH - 18);
        const hw1 = baseHalf + (topHalf - baseHalf) * frac1;
        const hw2 = baseHalf + (topHalf - baseHalf) * frac2;
        ctx.beginPath();
        ctx.moveTo(tx - hw1, y1);
        ctx.lineTo(tx + hw2, y2);
        ctx.moveTo(tx + hw1, y1);
        ctx.lineTo(tx - hw2, y2);
        ctx.moveTo(tx - hw2, y2);
        ctx.lineTo(tx + hw2, y2);
        ctx.stroke();
      }

      // Mast
      ctx.strokeStyle = "rgba(255, 255, 255, 0.72)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(tx, topY + 18);
      ctx.lineTo(tx, topY);
      ctx.stroke();

      // Expanding signal rings
      for (let k = 0; k < 3; k++) {
        const prog = (time * 0.48 + phaseOffset + k * 0.33) % 1;
        const r = 10 + prog * 68;
        ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - prog) * 0.5})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(tx, topY, r, -Math.PI * 0.85, -Math.PI * 0.15);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(tx, topY, r, Math.PI * 0.15, Math.PI * 0.85);
        ctx.stroke();
      }

      // Top glowing beacon
      const glow = ctx.createRadialGradient(tx, topY, 1, tx, topY, 16);
      glow.addColorStop(0, "rgba(255,255,255,0.95)");
      glow.addColorStop(0.4, "rgba(56,189,248,0.65)");
      glow.addColorStop(1, "rgba(56,189,248,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(tx, topY, 16, 0, Math.PI * 2);
      ctx.fill();

      return { x: tx, y: topY };
    };

    const drawCloudHub = (cx, cy, s) => {
      const grad = ctx.createRadialGradient(cx, cy, s * 0.12, cx, cy, s * 1.9);
      grad.addColorStop(0, "rgba(56, 189, 248, 0.32)");
      grad.addColorStop(0.55, "rgba(29, 99, 220, 0.12)");
      grad.addColorStop(1, "rgba(29, 99, 220, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, s * 1.9, 0, Math.PI * 2);
      ctx.fill();

      // Stylized cloud outline
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(s, s);
      ctx.fillStyle = "rgba(13, 44, 108, 0.55)";
      ctx.strokeStyle = "rgba(125, 211, 252, 0.68)";
      ctx.lineWidth = 1.8 / s;
      ctx.beginPath();
      ctx.moveTo(-0.72, 0.36);
      ctx.bezierCurveTo(-1.08, 0.36, -1.12, -0.18, -0.68, -0.22);
      ctx.bezierCurveTo(-0.62, -0.78, 0.1, -0.92, 0.38, -0.45);
      ctx.bezierCurveTo(0.84, -0.5, 1.08, -0.05, 0.88, 0.28);
      ctx.bezierCurveTo(0.82, 0.36, 0.72, 0.36, 0.64, 0.36);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Subtle inner Wi-Fi icon arcs
      ctx.strokeStyle = "rgba(255,255,255,0.68)";
      ctx.lineWidth = 1.5 / s;
      [0.14, 0.27, 0.4].forEach((r) => {
        ctx.beginPath();
        ctx.arc(0, 0.18, r, -Math.PI * 0.78, -Math.PI * 0.22);
        ctx.stroke();
      });
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(0, 0.22, 0.045, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const drawCircuitGrid = () => {
      const yBase = h * 0.89;
      ctx.strokeStyle = "rgba(56, 189, 248, 0.13)";
      ctx.lineWidth = 1;
      for (let i = 0; i < 6; i++) {
        const y = yBase + (i - 2) * 14;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      // Diagonal glowing traces from bottom left to right
      const traces = [
        [0.08, 0.88, 0.28, 0.78, 0.48, 0.85],
        [0.12, 0.94, 0.34, 0.86, 0.56, 0.91],
        [0.64, 0.9, 0.78, 0.84, 0.92, 0.88]
      ];
      ctx.strokeStyle = "rgba(56, 189, 248, 0.22)";
      traces.forEach(([x0, y0, x1, y1, x2, y2]) => {
        ctx.beginPath();
        ctx.moveTo(w * x0, h * y0);
        ctx.lineTo(w * x1, h * y1);
        ctx.lineTo(w * x2, h * y2);
        ctx.stroke();
      });
    };

    const renderHero = () => {
      ctx.clearRect(0, 0, w, h);

      // Ambient particles
      stars.forEach((s) => {
        const twinkle = s.alpha * (0.65 + 0.35 * Math.sin(time * 1.4 + s.phase));
        ctx.fillStyle = `rgba(186, 230, 253, ${twinkle})`;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      });

      drawCircuitGrid();
      drawSkyline();
      drawServerRacks();

      // Key network coordinates (framed away from center text)
      const isNarrow = w < 720;
      const serverTop = { x: Math.max(24, w * 0.045) + 64, y: h * 0.86 - 146 };
      const leftNodeA = { x: w * 0.16, y: h * 0.44 };
      const leftNodeB = { x: w * 0.21, y: h * 0.25 };
      const cloudPos = isNarrow
        ? { x: w * 0.5, y: h * 0.19 }
        : { x: w * 0.28, y: h * 0.22 };
      const midRelay = { x: w * 0.72, y: h * 0.24 };
      const tower1 = drawTower(w * (isNarrow ? 0.86 : 0.83), h * 0.88, Math.min(270, h * 0.42), 0);
      const tower2 = drawTower(w * (isNarrow ? 0.73 : 0.915), h * 0.90, Math.min(185, h * 0.28), 0.42);
      const bottomNodeL = { x: w * 0.30, y: h * 0.84 };
      const bottomNodeR = { x: w * 0.68, y: h * 0.83 };

      const links = [
        { p0: serverTop, cp: { x: w * 0.08, y: h * 0.56 }, p1: leftNodeA },
        { p0: leftNodeA, cp: { x: w * 0.15, y: h * 0.31 }, p1: leftNodeB },
        { p0: leftNodeB, cp: { x: w * 0.22, y: h * 0.18 }, p1: cloudPos },
        { p0: cloudPos, cp: { x: w * 0.5, y: h * 0.09 }, p1: midRelay },
        { p0: midRelay, cp: { x: w * 0.81, y: h * 0.27 }, p1: tower1 },
        { p0: tower1, cp: { x: w * 0.88, y: h * 0.44 }, p1: tower2 },
        { p0: serverTop, cp: { x: w * 0.19, y: h * 0.89 }, p1: bottomNodeL },
        { p0: bottomNodeL, cp: { x: w * 0.49, y: h * 0.92 }, p1: bottomNodeR },
        { p0: bottomNodeR, cp: { x: w * 0.76, y: h * 0.65 }, p1: tower1 },
        { p0: leftNodeA, cp: { x: w * 0.22, y: h * 0.66 }, p1: bottomNodeL },
        { p0: midRelay, cp: { x: w * 0.64, y: h * 0.58 }, p1: bottomNodeR }
      ];

      // Draw network arcs
      links.forEach((lk) => {
        ctx.strokeStyle = "rgba(56, 189, 248, 0.24)";
        ctx.lineWidth = 1.15;
        ctx.setLineDash([4, 6]);
        ctx.beginPath();
        ctx.moveTo(lk.p0.x, lk.p0.y);
        ctx.quadraticCurveTo(lk.cp.x, lk.cp.y, lk.p1.x, lk.p1.y);
        ctx.stroke();
      });
      ctx.setLineDash([]);

      // Draw nodes
      [serverTop, leftNodeA, leftNodeB, midRelay, bottomNodeL, bottomNodeR].forEach((n, idx) => {
        const pulse = 3.2 + Math.sin(time * 2.2 + idx) * 1.1;
        ctx.fillStyle = "rgba(56, 189, 248, 0.25)";
        ctx.beginPath();
        ctx.arc(n.x, n.y, pulse + 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#e0f2fe";
        ctx.beginPath();
        ctx.arc(n.x, n.y, 3.2, 0, Math.PI * 2);
        ctx.fill();
      });

      // Cloud hub drawn cleanly on top of lines
      drawCloudHub(cloudPos.x, cloudPos.y, isNarrow ? 34 : 44);

      // Animated data packets flowing back & forth
      packets.forEach((pk) => {
        if (!prefersReducedMotion) {
          pk.t += pk.speed * pk.dir;
          if (pk.t > 1) { pk.t = 1; pk.dir = -1; }
          if (pk.t < 0) { pk.t = 0; pk.dir = 1; }
        }
        const lk = links[pk.linkIdx];
        const pt = bezierPoint(lk.p0, lk.cp, lk.p1, pk.t);

        // Short trailing comet tail
        const tailT = Math.min(1, Math.max(0, pk.t - pk.dir * 0.06));
        const tailPt = bezierPoint(lk.p0, lk.cp, lk.p1, tailT);
        const tailGrad = ctx.createLinearGradient(tailPt.x, tailPt.y, pt.x, pt.y);
        tailGrad.addColorStop(0, "rgba(56, 189, 248, 0)");
        tailGrad.addColorStop(1, pk.color);
        ctx.strokeStyle = tailGrad;
        ctx.lineWidth = pk.size * 0.9;
        ctx.beginPath();
        ctx.moveTo(tailPt.x, tailPt.y);
        ctx.lineTo(pt.x, pt.y);
        ctx.stroke();

        // Bright core dot
        ctx.fillStyle = pk.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pk.size, 0, Math.PI * 2);
        ctx.fill();
      });

      if (!prefersReducedMotion) {
        time += 0.016;
        requestAnimationFrame(renderHero);
      }
    };

    resizeHero();
    window.addEventListener("resize", () => {
      resizeHero();
      if (prefersReducedMotion) renderHero();
    });
    renderHero();
  }

  /* --------------------------------------------
   * 5. About Me Globe Canvas: Interconnected Earth
   *    with Radiating Wi-Fi Signals & Network Arcs
   * -------------------------------------------- */
  const globeCanvas = document.getElementById("globe-canvas");
  if (globeCanvas) {
    const gctx = globeCanvas.getContext("2d");
    let gw = 0;
    let gh = 0;
    let gdpr = 1;
    let rot = 0.4;

    const hubs = [
      { lat: 0.68, lon: 0.28, name: "EU" },
      { lat: 0.62, lon: 0.65, name: "ME" },
      { lat: 0.72, lon: -1.35, name: "NA" },
      { lat: 0.56, lon: 1.98, name: "EA" },
      { lat: -0.25, lon: 0.42, name: "AF" },
      { lat: -0.45, lon: -0.95, name: "SA" },
      { lat: 0.22, lon: 1.32, name: "IN" },
      { lat: 0.95, lon: 0.88, name: "NE" },
      { lat: -0.58, lon: 2.35, name: "AU" }
    ];

    const connections = [
      [0, 1], [0, 2], [0, 3], [0, 4],
      [1, 6], [1, 4], [2, 5], [3, 6],
      [3, 8], [4, 5], [0, 7], [7, 3]
    ];

    const resizeGlobe = () => {
      gdpr = Math.min(window.devicePixelRatio || 1, 2);
      gw = globeCanvas.clientWidth;
      gh = globeCanvas.clientHeight;
      globeCanvas.width = gw * gdpr;
      globeCanvas.height = gh * gdpr;
      gctx.setTransform(gdpr, 0, 0, gdpr, 0, 0);
    };

    const project = (lat, lon, R, cx, cy, tilt = 0.28) => {
      const x0 = Math.cos(lat) * Math.sin(lon + rot);
      const y0 = Math.sin(lat);
      const z0 = Math.cos(lat) * Math.cos(lon + rot);
      const y = y0 * Math.cos(tilt) - z0 * Math.sin(tilt);
      const z = y0 * Math.sin(tilt) + z0 * Math.cos(tilt);
      return { x: cx + x0 * R, y: cy - y * R, z };
    };

    let gTime = 0;
    const renderGlobe = () => {
      gctx.clearRect(0, 0, gw, gh);
      const cx = gw / 2;
      const cy = gh / 2;
      const R = Math.min(gw, gh) * 0.34;

      // Ambient outer glow
      const halo = gctx.createRadialGradient(cx, cy, R * 0.65, cx, cy, R * 1.48);
      halo.addColorStop(0, "rgba(56, 189, 248, 0.26)");
      halo.addColorStop(0.55, "rgba(29, 99, 220, 0.14)");
      halo.addColorStop(1, "rgba(5, 19, 50, 0)");
      gctx.fillStyle = halo;
      gctx.beginPath();
      gctx.arc(cx, cy, R * 1.48, 0, Math.PI * 2);
      gctx.fill();

      // Solid sphere core
      const sphereGrad = gctx.createRadialGradient(cx - R * 0.32, cy - R * 0.32, R * 0.1, cx, cy, R);
      sphereGrad.addColorStop(0, "rgba(29, 107, 230, 0.62)");
      sphereGrad.addColorStop(0.65, "rgba(10, 36, 92, 0.85)");
      sphereGrad.addColorStop(1, "rgba(6, 20, 56, 0.96)");
      gctx.fillStyle = sphereGrad;
      gctx.beginPath();
      gctx.arc(cx, cy, R, 0, Math.PI * 2);
      gctx.fill();

      // Latitude parallels
      for (let l = -60; l <= 60; l += 30) {
        const lat = (l * Math.PI) / 180;
        gctx.beginPath();
        for (let d = 0; d <= 72; d++) {
          const lon = (d / 72) * Math.PI * 2;
          const p = project(lat, lon, R, cx, cy);
          if (d === 0) gctx.moveTo(p.x, p.y);
          else gctx.lineTo(p.x, p.y);
        }
        gctx.strokeStyle = "rgba(125, 211, 252, 0.18)";
        gctx.lineWidth = 1;
        gctx.stroke();
      }

      // Longitude meridians
      for (let m = 0; m < 12; m++) {
        const lon = (m / 12) * Math.PI * 2;
        gctx.beginPath();
        for (let d = -36; d <= 36; d++) {
          const lat = (d / 36) * (Math.PI / 2);
          const p = project(lat, lon, R, cx, cy);
          if (d === -36) gctx.moveTo(p.x, p.y);
          else gctx.lineTo(p.x, p.y);
        }
        gctx.strokeStyle = "rgba(125, 211, 252, 0.14)";
        gctx.lineWidth = 1;
        gctx.stroke();
      }

      // Sphere outer rim
      gctx.strokeStyle = "rgba(56, 189, 248, 0.5)";
      gctx.lineWidth = 1.6;
      gctx.beginPath();
      gctx.arc(cx, cy, R, 0, Math.PI * 2);
      gctx.stroke();

      // Satellite orbit ring
      gctx.save();
      gctx.translate(cx, cy);
      gctx.rotate(-0.34);
      gctx.strokeStyle = "rgba(125, 211, 252, 0.25)";
      gctx.setLineDash([4, 6]);
      gctx.lineWidth = 1.2;
      gctx.beginPath();
      gctx.ellipse(0, 0, R * 1.32, R * 0.42, 0, 0, Math.PI * 2);
      gctx.stroke();
      gctx.setLineDash([]);
      const satA = gTime * 0.65;
      const sx = Math.cos(satA) * R * 1.32;
      const sy = Math.sin(satA) * R * 0.42;
      gctx.fillStyle = "#ffffff";
      gctx.beginPath();
      gctx.arc(sx, sy, 4, 0, Math.PI * 2);
      gctx.fill();
      gctx.fillStyle = "rgba(56, 189, 248, 0.4)";
      gctx.beginPath();
      gctx.arc(sx, sy, 9, 0, Math.PI * 2);
      gctx.fill();
      gctx.restore();

      // Project hubs
      const projected = hubs.map((h) => project(h.lat, h.lon, R, cx, cy));

      // Curved wireless arcs + moving pulses between hubs
      connections.forEach(([a, b], idx) => {
        const pa = projected[a];
        const pb = projected[b];
        if (pa.z < -0.25 && pb.z < -0.25) return;

        const mx = (pa.x + pb.x) / 2;
        const my = (pa.y + pb.y) / 2;
        const dx = mx - cx;
        const dy = my - cy;
        const dist = Math.hypot(dx, dy) || 1;
        const arch = R * 0.34;
        const cpx = mx + (dx / dist) * arch;
        const cpy = my + (dy / dist) * arch;

        const visibility = Math.min(1, Math.max(0.22, (Math.max(pa.z, pb.z) + 1) * 0.55));
        gctx.strokeStyle = `rgba(56, 189, 248, ${0.42 * visibility})`;
        gctx.lineWidth = 1.3;
        gctx.beginPath();
        gctx.moveTo(pa.x, pa.y);
        gctx.quadraticCurveTo(cpx, cpy, pb.x, pb.y);
        gctx.stroke();

        // Moving packet along arc
        const t = (gTime * (0.28 + (idx % 3) * 0.08) + idx * 0.19) % 1;
        const u = 1 - t;
        const px = u * u * pa.x + 2 * u * t * cpx + t * t * pb.x;
        const py = u * u * pa.y + 2 * u * t * cpy + t * t * pb.y;
        gctx.fillStyle = `rgba(255, 255, 255, ${0.95 * visibility})`;
        gctx.beginPath();
        gctx.arc(px, py, 2.7, 0, Math.PI * 2);
        gctx.fill();
      });

      // Hubs with radiating Wi-Fi arcs
      projected.forEach((p, idx) => {
        if (p.z < -0.2) return;
        const alpha = 0.35 + Math.max(0, p.z) * 0.65;
        // Radiating Wi-Fi wave on front-facing nodes
        if (p.z > 0.15) {
          const prog = (gTime * 0.55 + idx * 0.27) % 1;
          const wr = 7 + prog * 24;
          const ang = Math.atan2(p.y - cy, p.x - cx);
          gctx.strokeStyle = `rgba(125, 211, 252, ${(1 - prog) * 0.65 * alpha})`;
          gctx.lineWidth = 1.4;
          gctx.beginPath();
          gctx.arc(p.x, p.y, wr, ang - 0.65, ang + 0.65);
          gctx.stroke();
        }
        gctx.fillStyle = `rgba(56, 189, 248, ${0.32 * alpha})`;
        gctx.beginPath();
        gctx.arc(p.x, p.y, 7.5, 0, Math.PI * 2);
        gctx.fill();
        gctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        gctx.beginPath();
        gctx.arc(p.x, p.y, 3.2, 0, Math.PI * 2);
        gctx.fill();
      });

      if (!prefersReducedMotion) {
        rot += 0.0042;
        gTime += 0.016;
        requestAnimationFrame(renderGlobe);
      }
    };

    resizeGlobe();
    window.addEventListener("resize", () => {
      resizeGlobe();
      if (prefersReducedMotion) renderGlobe();
    });
    renderGlobe();
  }
});
// Project Details Modal Controls
document.querySelectorAll('[data-open-modal]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const modal = document.getElementById(btn.getAttribute('data-open-modal'));
    if (modal) {
      modal.hidden = false;
      document.body.style.overflow = 'hidden';
    }
  });
});

document.querySelectorAll('.project-modal-backdrop').forEach((backdrop) => {
  const closeModal = () => {
    backdrop.hidden = true;
    document.body.style.overflow = '';
  };

  backdrop.querySelectorAll('[data-close-modal]').forEach((el) => {
    el.addEventListener('click', closeModal);
  });

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeModal();
  });
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.project-modal-backdrop:not([hidden])').forEach((backdrop) => {
      backdrop.hidden = true;
    });
    document.body.style.overflow = '';
  }
});
