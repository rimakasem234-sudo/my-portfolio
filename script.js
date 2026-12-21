document.addEventListener("DOMContentLoaded", () => {
  /* -------------------------------------------------------
     1. Mobile Navigation Toggle
     ------------------------------------------------------- */
  const navToggle = document.getElementById("nav-toggle");
  const navLinksWrap = document.getElementById("nav-links");
  const navLinks = Array.from(document.querySelectorAll(".nav-links a[href^='#']"));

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
    const headerOffset = 110;
    const scrollPos = window.scrollY + headerOffset;

    if (
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 6
    ) {
      setActiveNav("#contact");
      return;
    }

    let currentId = sections.length ? sections[0].id : null;
    sections.forEach(({ id, target }) => {
      if (target.offsetTop <= scrollPos) {
        currentId = id;
      }
    });

    if (currentId) setActiveNav(currentId);
  };

  window.addEventListener("scroll", updateActiveOnScroll, { passive: true });
  updateActiveOnScroll();

  /* -------------------------------------------------------
     3. Hero Typing Animation (Restored Exact Phrases)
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
     4. Subtle Hero Network Canvas
     ------------------------------------------------------- */
  const canvas = document.getElementById("hero-canvas");
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let nodes = [];

    const resize = () => {
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
      const count = Math.min(48, Math.max(20, Math.floor(width / 28)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        r: Math.random() * 1.8 + 1.2
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > width) a.vx *= -1;
        if (a.y < 0 || a.y > height) a.vy *= -1;

        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(191, 219, 254, 0.7)";
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 135) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(147, 197, 253, ${0.22 * (1 - dist / 135)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
      window.requestAnimationFrame(draw);
    };

    resize();
    draw();
    window.addEventListener("resize", resize);
  }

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
      const dpr = window.devicePixelRatio || 1;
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
      halo.addColorStop(0, "rgba(96, 165, 250, 0.24)");
      halo.addColorStop(1, "rgba(96, 165, 250, 0)");
      gCtx.fillStyle = halo;
      gCtx.beginPath();
      gCtx.arc(cx, cy, R * 1.48, 0, Math.PI * 2);
      gCtx.fill();

      // Globe body sphere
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

        // Moving packet dot
        const t = (time * 0.35 + idx * 0.27) % 1;
        const inv = 1 - t;
        const px = inv * inv * a.x + 2 * inv * t * ctrlX + t * t * b.x;
        const py = inv * inv * a.y + 2 * inv * t * ctrlY + t * t * b.y;
        gCtx.beginPath();
        gCtx.arc(px, py, 2.2, 0, Math.PI * 2);
        gCtx.fillStyle = "#e0f2fe";
        gCtx.fill();
      });

      // Wireless hubs & radiating pulse on Calabria hub (index 0)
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

      // Tilted orbiting satellite ring + satellite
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
