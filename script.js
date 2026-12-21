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
     3. Hero Typing Animation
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
     4. Hero Animated Telecom Network Canvas
        (Server Racks, Signal Towers, Cloud Hub & Data Packets)
     ------------------------------------------------------- */
  const initNetworkCanvas = () => {
    const canvas = document.getElementById("hero-canvas");
    if (!canvas || !canvas.getContext) return;

    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let dpr = 1;
    let stars = [];
    let particles = [];
    let nodes = [];
    let routes = [];
    let packets = [];
    let tGlobal = 0;
    const mouse = { x: -9999, y: -9999 };
    const packetColors = ["#ffffff", "#7dd3fc", "#38bdf8"];

    const buildScene = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.offsetWidth;
      height = canvas.offsetHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Ambient stars
      const starCount = Math.min(55, Math.max(24, Math.floor(width / 24)));
      stars = Array.from({ length: starCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.4 + 0.5,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 1.4 + 0.6
      }));

      // Floating subtle mesh particles
      const meshCount = Math.min(34, Math.max(16, Math.floor(width / 42)));
      particles = Array.from({ length: meshCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.6 + 1.0
      }));

      // Telecom infrastructure nodes framing the left & right flanks
      const compact = width < 720;
      if (compact) {
        nodes = [
          { type: "server", x: width * 0.14, y: height * 0.24 },
          { type: "tower",  x: width * 0.12, y: height * 0.78 },
          { type: "cloud",  x: width * 0.86, y: height * 0.24 },
          { type: "db",     x: width * 0.87, y: height * 0.78 }
        ];
        routes = [
          { from: 0, to: 1, bend: -28 },
          { from: 0, to: 2, bend: -46 },
          { from: 1, to: 3, bend: 44 },
          { from: 2, to: 3, bend: 28 }
        ];
      } else {
        nodes = [
          { type: "server", x: width * 0.10, y: height * 0.30 }, // 0: Server Rack (Left Top)
          { type: "edge",   x: width * 0.20, y: height * 0.62 }, // 1: Edge Gateway (Left Mid)
          { type: "tower",  x: width * 0.08, y: height * 0.78 }, // 2: Cell Tower (Left Bottom)
          { type: "cloud",  x: width * 0.89, y: height * 0.28 }, // 3: Cloud Hub (Right Top)
          { type: "db",     x: width * 0.80, y: height * 0.64 }, // 4: Time-Series DB (Right Mid)
          { type: "tower",  x: width * 0.92, y: height * 0.78 }  // 5: Cell Tower (Right Bottom)
        ];
        routes = [
          { from: 0, to: 1, bend: -32 },
          { from: 2, to: 1, bend: -24 },
          { from: 0, to: 3, bend: -92 }, // Upper backbone arc across top
          { from: 1, to: 4, bend: 96 },  // Lower backbone arc below hero buttons
          { from: 3, to: 4, bend: 30 },
          { from: 5, to: 4, bend: 24 },
          { from: 2, to: 5, bend: 64 },  // Bottom edge-to-edge link
          { from: 0, to: 2, bend: -42 },
          { from: 3, to: 5, bend: 42 }
        ];
      }

      // Bi-directional data packets gliding along curved links
      packets = [];
      routes.forEach((route, idx) => {
        for (let k = 0; k < 2; k++) {
          packets.push({
            routeIdx: idx,
            progress: (idx * 0.21 + k * 0.5) % 1,
            speed: 0.0028 + ((idx + k) % 3) * 0.0008,
            dir: k % 2 === 0 ? 1 : -1,
            color: packetColors[(idx + k) % packetColors.length],
            size: k === 0 ? 2.8 : 2.2
          });
        }
      });
    };

    const getControlPoint = (a, b, bend) => {
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      return { x: mx, y: my + bend };
    };

    const evalQuad = (a, c, b, t) => {
      const inv = 1 - t;
      return {
        x: inv * inv * a.x + 2 * inv * t * c.x + t * t * b.x,
        y: inv * inv * a.y + 2 * inv * t * c.y + t * t * b.y
      };
    };

    const drawNodeGlow = (x, y, radius, alpha) => {
      const g = ctx.createRadialGradient(x, y, 2, x, y, radius);
      g.addColorStop(0, `rgba(56, 189, 248, ${alpha})`);
      g.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    };

    const drawServerRack = (x, y, time) => {
      drawNodeGlow(x, y, 44, 0.22);
      const w = 34;
      const h = 42;
      const left = x - w / 2;
      const top = y - h / 2;

      ctx.strokeStyle = "rgba(125, 211, 252, 0.72)";
      ctx.fillStyle = "rgba(15, 31, 69, 0.75)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(left, top, w, h, 5) : ctx.rect(left, top, w, h);
      ctx.fill();
      ctx.stroke();

      for (let i = 0; i < 3; i++) {
        const sy = top + 6 + i * 11.5;
        ctx.strokeStyle = "rgba(147, 197, 253, 0.45)";
        ctx.lineWidth = 1;
        ctx.strokeRect(left + 5, sy, w - 10, 7.5);

        const blink = Math.sin(time * 3.4 + i * 2.1) > 0;
        ctx.fillStyle = blink ? "#38bdf8" : "#10b981";
        ctx.beginPath();
        ctx.arc(left + 9.5, sy + 3.75, 1.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "rgba(186, 230, 253, 0.5)";
        ctx.fillRect(left + 14, sy + 3, 10, 1.5);
      }
    };

    const drawCloudHub = (x, y, time) => {
      const pulse = 0.22 + 0.08 * Math.sin(time * 2.2);
      drawNodeGlow(x, y, 52, pulse);

      ctx.save();
      ctx.translate(x, y + 3);
      ctx.fillStyle = "rgba(15, 31, 69, 0.78)";
      ctx.strokeStyle = "rgba(125, 211, 252, 0.8)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-18, 9);
      ctx.bezierCurveTo(-26, 9, -27, -4, -17, -5);
      ctx.bezierCurveTo(-15, -17, 1, -18, 5, -7);
      ctx.bezierCurveTo(10, -12, 20, -7, 19, 1);
      ctx.bezierCurveTo(25, 2, 24, 9, 17, 9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.arc(0, 1, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const drawTower = (x, y, time) => {
      drawNodeGlow(x, y - 10, 38, 0.18);

      // Signal wave arcs
      for (let i = 0; i < 2; i++) {
        const p = (time * 0.65 + i * 0.5) % 1;
        const rr = 8 + p * 20;
        const alpha = (1 - p) * 0.55;
        ctx.strokeStyle = `rgba(56, 189, 248, ${alpha})`;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(x, y - 15, rr, -Math.PI * 0.82, -Math.PI * 0.18);
        ctx.stroke();
      }

      // Lattice mast
      ctx.strokeStyle = "rgba(147, 197, 253, 0.75)";
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.moveTo(x, y - 14);
      ctx.lineTo(x - 10, y + 18);
      ctx.moveTo(x, y - 14);
      ctx.lineTo(x + 10, y + 18);
      ctx.moveTo(x - 5, y + 2);
      ctx.lineTo(x + 5, y + 2);
      ctx.moveTo(x - 8, y + 11);
      ctx.lineTo(x + 8, y + 11);
      ctx.stroke();

      ctx.fillStyle = "#e0f2fe";
      ctx.beginPath();
      ctx.arc(x, y - 15, 2.6, 0, Math.PI * 2);
      ctx.fill();
    };

    const drawEdgeNode = (x, y, time) => {
      drawNodeGlow(x, y, 36, 0.2);
      const pulse = (time * 0.7) % 1;
      ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - pulse) * 0.5})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x, y, 16 + pulse * 14, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = "rgba(15, 31, 69, 0.82)";
      ctx.strokeStyle = "rgba(125, 211, 252, 0.75)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(x - 12, y - 12, 24, 24, 5) : ctx.rect(x - 12, y - 12, 24, 24);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(x - 4, y - 4, 8, 8);
    };

    const drawDbNode = (x, y) => {
      drawNodeGlow(x, y, 38, 0.18);
      ctx.fillStyle = "rgba(15, 31, 69, 0.8)";
      ctx.strokeStyle = "rgba(125, 211, 252, 0.75)";
      ctx.lineWidth = 1.35;

      const rx = 14;
      const ry = 5;
      // Cylinder body
      ctx.beginPath();
      ctx.moveTo(x - rx, y - 10);
      ctx.lineTo(x - rx, y + 10);
      ctx.ellipse(x, y + 10, rx, ry, 0, Math.PI, 0, true);
      ctx.lineTo(x + rx, y - 10);
      ctx.fill();
      ctx.stroke();

      // Middle band & top rim
      ctx.beginPath();
      ctx.ellipse(x, y - 10, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = "rgba(147, 197, 253, 0.5)";
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI);
      ctx.stroke();
    };

    const renderHero = () => {
      ctx.clearRect(0, 0, width, height);
      tGlobal += 0.016;

      // 1. Twinkling stars
      stars.forEach((s) => {
        const a = 0.22 + 0.35 * (0.5 + 0.5 * Math.sin(tGlobal * s.speed + s.phase));
        ctx.fillStyle = `rgba(224, 242, 254, ${a})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // 2. Subtle floating mesh particles + mouse link
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        ctx.fillStyle = "rgba(186, 230, 253, 0.36)";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < 120) {
            ctx.strokeStyle = `rgba(125, 211, 252, ${0.12 * (1 - d / 120)})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }

        const dm = Math.hypot(p.x - mouse.x, p.y - mouse.y);
        if (dm < 140) {
          ctx.strokeStyle = `rgba(56, 189, 248, ${0.28 * (1 - dm / 140)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
      }

      // 3. Curved backbone links
      routes.forEach((route) => {
        const a = nodes[route.from];
        const b = nodes[route.to];
        const c = getControlPoint(a, b, route.bend);

        ctx.save();
        ctx.strokeStyle = "rgba(125, 211, 252, 0.24)";
        ctx.lineWidth = 1.25;
        ctx.setLineDash([5, 6]);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.quadraticCurveTo(c.x, c.y, b.x, b.y);
        ctx.stroke();
        ctx.restore();
      });

      // 4. Glowing bi-directional data packets with soft trails
      packets.forEach((pk) => {
        const route = routes[pk.routeIdx];
        const a = nodes[route.from];
        const b = nodes[route.to];
        const c = getControlPoint(a, b, route.bend);

        pk.progress += pk.speed * pk.dir;
        if (pk.progress > 1) pk.progress = 0;
        if (pk.progress < 0) pk.progress = 1;

        for (let step = 4; step >= 0; step--) {
          let tt = pk.progress - pk.dir * step * 0.018;
          if (tt < 0 || tt > 1) continue;
          const pos = evalQuad(a, c, b, tt);
          const ratio = 1 - step / 5;
          ctx.fillStyle = pk.color;
          ctx.globalAlpha = step === 0 ? 0.98 : ratio * 0.36;
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, pk.size * (step === 0 ? 1 : ratio * 0.85), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      });

      // 5. Infrastructure nodes drawn above links
      nodes.forEach((n) => {
        if (n.type === "server") drawServerRack(n.x, n.y, tGlobal);
        else if (n.type === "cloud") drawCloudHub(n.x, n.y, tGlobal);
        else if (n.type === "tower") drawTower(n.x, n.y, tGlobal);
        else if (n.type === "edge") drawEdgeNode(n.x, n.y, tGlobal);
        else if (n.type === "db") drawDbNode(n.x, n.y);
      });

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
     5. About Me Interactive Network Globe Canvas
     ------------------------------------------------------- */
  const globeCanvas = document.getElementById("globe-canvas");
  if (globeCanvas && globeCanvas.getContext) {
    const gCtx = globeCanvas.getContext("2d");
    let gSize = 320;
    let rot = 0;
    let time = 0;

    const hubs = [
      { lat: 39.3, lon: 16.2 },   // Calabria, Italy
      { lat: 35.5, lon: 35.8 },   // Latakia, Syria
      { lat: 48.8, lon: 2.3 },    // Paris
      { lat: 51.5, lon: -0.1 },   // London
      { lat: 40.7, lon: -74.0 },  // New York
      { lat: 35.7, lon: 139.7 },  // Tokyo
      { lat: 25.2, lon: 55.3 }    // Dubai
    ];

    const links = [
      [0, 1],
      [0, 2],
      [0, 3],
      [2, 4],
      [1, 6],
      [6, 5],
      [3, 4]
    ];

    const setupGlobeSize = () => {
      const parentWidth = globeCanvas.parentElement
        ? globeCanvas.parentElement.clientWidth
        : 320;
      gSize = Math.max(220, Math.min(330, parentWidth));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      globeCanvas.width = gSize * dpr;
      globeCanvas.height = gSize * dpr;
      gCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const project = (latDeg, lonDeg, yaw, R, cx, cy, tiltX = 0.3) => {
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
      const R = gSize * 0.33;

      gCtx.clearRect(0, 0, gSize, gSize);

      // Soft outer halo
      const halo = gCtx.createRadialGradient(cx, cy, R * 0.72, cx, cy, R * 1.48);
      halo.addColorStop(0, "rgba(56, 189, 248, 0.25)");
      halo.addColorStop(1, "rgba(56, 189, 248, 0)");
      gCtx.fillStyle = halo;
      gCtx.beginPath();
      gCtx.arc(cx, cy, R * 1.48, 0, Math.PI * 2);
      gCtx.fill();

      // Globe sphere
      const sphereGrad = gCtx.createRadialGradient(
        cx - R * 0.32,
        cy - R * 0.35,
        R * 0.12,
        cx,
        cy,
        R
      );
      sphereGrad.addColorStop(0, "rgba(59, 130, 246, 0.52)");
      sphereGrad.addColorStop(0.55, "rgba(30, 58, 138, 0.65)");
      sphereGrad.addColorStop(1, "rgba(9, 21, 51, 0.88)");
      gCtx.fillStyle = sphereGrad;
      gCtx.beginPath();
      gCtx.arc(cx, cy, R, 0, Math.PI * 2);
      gCtx.fill();

      gCtx.strokeStyle = "rgba(147, 197, 253, 0.38)";
      gCtx.lineWidth = 1.25;
      gCtx.stroke();

      // Latitude parallels
      for (let lat = -60; lat <= 60; lat += 30) {
        gCtx.beginPath();
        let started = false;
        for (let lon = 0; lon <= 360; lon += 6) {
          const p = project(lat, lon, rot, R, cx, cy);
          if (p.z > -0.15) {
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
        gCtx.strokeStyle = "rgba(147, 197, 253, 0.2)";
        gCtx.lineWidth = 0.8;
        gCtx.stroke();
      }

      // Longitude meridians
      for (let lon = 0; lon < 360; lon += 30) {
        gCtx.beginPath();
        let started = false;
        for (let lat = -90; lat <= 90; lat += 6) {
          const p = project(lat, lon, rot, R, cx, cy);
          if (p.z > -0.15) {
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
        gCtx.strokeStyle = "rgba(147, 197, 253, 0.2)";
        gCtx.lineWidth = 0.8;
        gCtx.stroke();
      }

      // Projected hubs
      const projected = hubs.map((h) => project(h.lat, h.lon, rot, R, cx, cy));

      // Connection arcs + moving data packets
      links.forEach(([i, j], idx) => {
        const a = projected[i];
        const b = projected[j];
        if (a.z < -0.1 && b.z < -0.1) return;

        const mx = a.nx + b.nx;
        const my = a.ny + b.ny;
        const mz = a.z + b.z;
        const mLen = Math.hypot(mx, my, mz) || 1;
        const ctrlX = cx + (mx / mLen) * R * 1.3;
        const ctrlY = cy - (my / mLen) * R * 1.3;

        gCtx.beginPath();
        gCtx.moveTo(a.x, a.y);
        gCtx.quadraticCurveTo(ctrlX, ctrlY, b.x, b.y);
        gCtx.strokeStyle = "rgba(96, 165, 250, 0.55)";
        gCtx.lineWidth = 1.15;
        gCtx.stroke();

        const t = (time * 0.35 + idx * 0.27) % 1;
        const inv = 1 - t;
        const px = inv * inv * a.x + 2 * inv * t * ctrlX + t * t * b.x;
        const py = inv * inv * a.y + 2 * inv * t * ctrlY + t * t * b.y;
        gCtx.beginPath();
        gCtx.arc(px, py, 2.3, 0, Math.PI * 2);
        gCtx.fillStyle = "#e0f2fe";
        gCtx.fill();
      });

      // Wireless hubs & radiating pulse on Calabria hub
      projected.forEach((p, idx) => {
        if (p.z < -0.05) return;
        const alpha = 0.45 + 0.55 * Math.max(0, p.z);

        if (idx === 0) {
          for (let rIdx = 0; rIdx < 2; rIdx++) {
            const pulse = (time * 0.8 + rIdx * 0.5) % 1;
            const ringR = 4 + pulse * 14;
            gCtx.beginPath();
            gCtx.arc(p.x, p.y, ringR, 0, Math.PI * 2);
            gCtx.strokeStyle = `rgba(125, 211, 252, ${(1 - pulse) * 0.7})`;
            gCtx.lineWidth = 1.1;
            gCtx.stroke();
          }
        }

        gCtx.beginPath();
        gCtx.arc(p.x, p.y, idx === 0 || idx === 1 ? 3.8 : 2.8, 0, Math.PI * 2);
        gCtx.fillStyle = `rgba(186, 230, 253, ${alpha})`;
        gCtx.fill();
      });

      // Orbiting satellite ring + satellite
      const orbitTilt = -0.35;
      const rx = R * 1.28;
      const ry = R * 0.38;

      gCtx.save();
      gCtx.translate(cx, cy);
      gCtx.rotate(orbitTilt);
      gCtx.beginPath();
      gCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      gCtx.setLineDash([4, 5]);
      gCtx.strokeStyle = "rgba(191, 219, 254, 0.35)";
      gCtx.lineWidth = 1;
      gCtx.stroke();
      gCtx.setLineDash([]);

      const satAngle = time * 0.7;
      const sx = Math.cos(satAngle) * rx;
      const sy = Math.sin(satAngle) * ry;
      gCtx.beginPath();
      gCtx.arc(sx, sy, 3.6, 0, Math.PI * 2);
      gCtx.fillStyle = "#ffffff";
      gCtx.fill();
      gCtx.restore();

      rot += 0.0042;
      time += 0.016;
      window.requestAnimationFrame(renderGlobe);
    };

    setupGlobeSize();
    renderGlobe();
    window.addEventListener("resize", setupGlobeSize);
  }

  /* -------------------------------------------------------
     6. Project Details Modal
     ------------------------------------------------------- */
  const openModal = (modalId) => {
    const modal = document.getElementById(modalId);
    if (!modal) return;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  };

  const closeModal = (backdrop) => {
    backdrop.hidden = true;
    document.body.style.overflow = "";
  };

  document.querySelectorAll("[data-open-modal]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      openModal(trigger.getAttribute("data-open-modal"));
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
