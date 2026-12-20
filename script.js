/* ==========================================================================
   Rima Kasem Portfolio — Interactive Logic
   1. Dynamic RF / OFDM multi-carrier waveform hero canvas
   2. Typing headline rotation
   3. Sticky navbar + precise ScrollSpy (clears on Hero top)
   4. Mobile navigation menu
   5. Smooth scroll reveal animations
   6. Project status filtering (All / Completed / Ongoing)
   7. Copy-to-clipboard buttons (DOI / Email)
   8. Back-to-top button
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  /* 1. Navbar scroll state & Back-to-Top button */
  const navbar = document.getElementById('navbar');
  const backToTop = document.getElementById('back-to-top');
  const navToggle = document.getElementById('nav-toggle');
  const navLinksWrap = document.getElementById('nav-links');
  const navAnchors = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  const sections = navAnchors
    .map(a => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  function updateNavbarAndSpy() {
    const y = window.scrollY;
    if (navbar && !navbar.classList.contains('solid')) {
      navbar.classList.toggle('scrolled', y > 40);
    }
    if (backToTop) {
      backToTop.classList.toggle('show', y > 520);
    }

    if (navAnchors.length === 0) return;

    // Clear active tab cleanly when at the top Hero section
    const firstSection = sections[0];
    if (firstSection && y < firstSection.offsetTop - 160) {
      navAnchors.forEach(a => a.classList.remove('active'));
      return;
    }

    const scrollProbe = y + 180;
    let activeId = '';

    for (const sec of sections) {
      if (scrollProbe >= sec.offsetTop) {
        activeId = sec.id;
      }
    }

    // Highlight Contact when scrolled to the bottom of the page
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
      activeId = sections[sections.length - 1]?.id || activeId;
    }

    navAnchors.forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === `#${activeId}`);
    });
  }

  window.addEventListener('scroll', updateNavbarAndSpy, { passive: true });
  updateNavbarAndSpy();

  /* 2. Mobile menu toggle */
  if (navToggle && navLinksWrap) {
    navToggle.addEventListener('click', () => {
      const open = navLinksWrap.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(open));
    });

    navAnchors.forEach(a => {
      a.addEventListener('click', () => {
        navLinksWrap.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* 3. Back to top click */
  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* 4. Typing Effect in Hero */
  const typedEl = document.getElementById('typed-text');
  if (typedEl) {
    const phrases = [
      'MSc Student in Telecommunications Engineering',
      'IoT & Digital Twin Researcher',
      'Edge–Cloud AI | RAG | IoT Security | SDN',
      'Wireless Sensing & UI/UX Designer'
    ];
    let phraseIdx = 0;
    let charIdx = 0;
    let isDeleting = false;

    function tick() {
      const current = phrases[phraseIdx];
      typedEl.textContent = current.slice(0, charIdx);

      let delay = isDeleting ? 34 : 62;
      if (!isDeleting && charIdx === current.length) {
        delay = 1850;
        isDeleting = true;
      } else if (isDeleting && charIdx === 0) {
        isDeleting = false;
        phraseIdx = (phraseIdx + 1) % phrases.length;
        delay = 400;
      }

      charIdx += isDeleting ? -1 : 1;
      setTimeout(tick, delay);
    }
    tick();
  }

  /* 5. Modern Hero RF / Multi-Carrier Wave Canvas */
  const canvas = document.getElementById('hero-wave-canvas');
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext('2d');
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let t = 0;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener('resize', resize);

    const waves = [
      { amp: 34, freq: 0.0085, speed: 0.018, offset: 0.0, color: 'rgba(56, 189, 248, 0.42)', lineWidth: 2.2 },
      { amp: 24, freq: 0.013, speed: -0.014, offset: 1.4, color: 'rgba(96, 165, 250, 0.30)', lineWidth: 1.6 },
      { amp: 46, freq: 0.006, speed: 0.011, offset: 2.7, color: 'rgba(14, 165, 233, 0.20)', lineWidth: 1.4 },
      { amp: 16, freq: 0.019, speed: 0.024, offset: 4.1, color: 'rgba(186, 230, 253, 0.24)', lineWidth: 1.2 }
    ];

    function drawFrame() {
      ctx.clearRect(0, 0, width, height);
      const baseY = height * 0.56;

      // Subtle OFDM subcarrier vertical spectrum ticks along the bottom
      const numBars = Math.max(24, Math.floor(width / 28));
      const stepX = width / numBars;
      for (let i = 0; i <= numBars; i++) {
        const x = i * stepX;
        const env = Math.sin((i / numBars) * Math.PI);
        const h = (14 + Math.abs(Math.sin(t * 0.025 + i * 0.42)) * 42) * env;
        const grad = ctx.createLinearGradient(x, height, x, height - h);
        grad.addColorStop(0, 'rgba(56, 189, 248, 0.02)');
        grad.addColorStop(1, 'rgba(56, 189, 248, 0.22)');
        ctx.fillStyle = grad;
        ctx.fillRect(x - 1.5, height - h, 3, h);
      }

      // Smooth flowing carrier waves
      for (const w of waves) {
        ctx.beginPath();
        for (let x = 0; x <= width; x += 4) {
          const envelope = Math.sin((x / width) * Math.PI);
          const y =
            baseY +
            Math.sin(x * w.freq + t * w.speed + w.offset) * w.amp * (0.45 + 0.55 * envelope) +
            Math.cos(x * w.freq * 1.9 - t * w.speed * 0.65) * (w.amp * 0.22);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = w.color;
        ctx.lineWidth = w.lineWidth;
        ctx.stroke();
      }

      // Soft crest sample nodes on primary wave
      const w0 = waves[0];
      for (let x = 40; x < width - 20; x += Math.max(70, width / 11)) {
        const envelope = Math.sin((x / width) * Math.PI);
        const y =
          baseY +
          Math.sin(x * w0.freq + t * w0.speed + w0.offset) * w0.amp * (0.45 + 0.55 * envelope) +
          Math.cos(x * w0.freq * 1.9 - t * w0.speed * 0.65) * (w0.amp * 0.22);
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(186, 230, 253, 0.85)';
        ctx.fill();
      }

      if (!prefersReduced) {
        t += 1;
        requestAnimationFrame(drawFrame);
      }
    }

    drawFrame();
  }

  /* 6. Scroll Reveal Observer */
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealItems.length) {
    const io = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    revealItems.forEach(el => io.observe(el));
  } else {
    revealItems.forEach(el => el.classList.add('is-visible'));
  }

  /* 7. Project Status Filters */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card[data-status]');
  if (filterBtns.length && projectCards.length) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.filter;
        filterBtns.forEach(b => b.classList.toggle('active', b === btn));
        projectCards.forEach(card => {
          const show = filter === 'all' || card.dataset.status === filter;
          card.classList.toggle('is-hidden', !show);
        });
      });
    });
  }

  /* 8. Copy-to-Clipboard Utility */
  document.querySelectorAll('[data-copy]').forEach(btn => {
    btn.addEventListener('click', () => {
      const value = btn.dataset.copy;
      if (!navigator.clipboard) return;
      navigator.clipboard.writeText(value).then(() => {
        const original = btn.textContent;
        btn.textContent = 'Copied!';
        setTimeout(() => {
          btn.textContent = original;
        }, 1800);
      });
    });
  });
});
