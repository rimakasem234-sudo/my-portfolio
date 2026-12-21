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
     3. Hero Typing Animation
     ------------------------------------------------------- */
  const typedEl = document.getElementById("typed-text");
  if (typedEl) {
    const phrases = [
      "Edge–Cloud IoT & Digital Twin Architectures",
      "Retrieval-Augmented Generation (RAG) & AI Systems",
      "UI/UX & Brand Identity Designer"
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
     5. Project Details Modal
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
     6. Copy Email Button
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
