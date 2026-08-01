/**
 * ============================================================
 * APURWA MITTAL — PORTFOLIO
 * script.js · Vanilla ES6+ · No dependencies
 * ============================================================
 *
 * Modules:
 *  1.  Utility helpers
 *  2.  Preloader
 *  3.  Custom cursor
 *  4.  Scroll progress bar
 *  5.  Sticky navbar + mobile menu
 *  6.  Smooth anchor navigation
 *  7.  Intersection Observer (scroll reveal)
 *  8.  Hero — animated counter stats
 *  9.  Hero — floating particles
 * 10.  Parallax on hero visual
 * 11.  Magnetic buttons
 * 12.  Skills bar animation
 * 13.  Testimonials slider
 * 14.  Photography lightbox
 * 15.  Dark mode toggle
 * 16.  Music toggle
 * 17.  Contact form handler
 * 18.  Back-to-top button
 * 19.  Footer year
 * 20.  Page transition
 * 21.  Keyboard & accessibility helpers
 * 22.  Init
 * ============================================================
 */

'use strict';

/* ─── 1. UTILITY HELPERS ──────────────────────────────────── */

/**
 * Shorthand querySelector
 * @param {string} sel - CSS selector
 * @param {Element} [ctx=document] - context element
 * @returns {Element|null}
 */
const qs = (sel, ctx = document) => ctx.querySelector(sel);

/**
 * Shorthand querySelectorAll → Array
 * @param {string} sel
 * @param {Element} [ctx=document]
 * @returns {Element[]}
 */
const qsa = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/**
 * Add event listener with optional options
 */
const on = (el, evt, fn, opts) => el && el.addEventListener(evt, fn, opts);

/**
 * Clamp a number between min and max
 */
const clamp = (val, min, max) => Math.min(Math.max(val, min), max);

/**
 * Linear interpolation
 */
const lerp = (a, b, t) => a + (b - a) * t;

/**
 * Debounce — delays fn until after wait ms since last call
 */
const debounce = (fn, wait = 100) => {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), wait); };
};

/**
 * Check if reduced motion preference is set
 */
const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Check if touch device
 */
const isTouchDevice = () =>
  window.matchMedia('(hover: none)').matches || 'ontouchstart' in window;

/* ─── 2. PRELOADER ────────────────────────────────────────── */

function initPreloader() {
  const preloader = qs('#preloader');
  if (!preloader) return;

  document.body.classList.add('is-loading');

  // Minimum display time for polish, then fade out
  const minTime = 1800;
  const startTime = performance.now();

  function hidePreloader() {
    const elapsed = performance.now() - startTime;
    const delay = Math.max(0, minTime - elapsed);

    setTimeout(() => {
      preloader.classList.add('hide');
      document.body.classList.remove('is-loading');

      // Remove from DOM after transition
      preloader.addEventListener('transitionend', () => {
        preloader.remove();
      }, { once: true });
    }, delay);
  }

  // Hide after window load
  if (document.readyState === 'complete') {
    hidePreloader();
  } else {
    on(window, 'load', hidePreloader);
  }
}

/* ─── 3. CUSTOM CURSOR ────────────────────────────────────── */

function initCursor() {
  if (isTouchDevice()) return;

  const cursor   = qs('#cursor');
  const follower = qs('#cursor-follower');
  const glow     = qs('#cursor-glow');
  if (!cursor || !follower || !glow) return;

  // Current and target positions
  let mx = -100, my = -100;   // raw mouse position
  let fx = -100, fy = -100;   // follower lerp target
  let gx = -100, gy = -100;   // glow lerp target
  let rafId;

  // Update cursor dot immediately on mousemove
  on(document, 'mousemove', (e) => {
    mx = e.clientX;
    my = e.clientY;
    cursor.style.left = mx + 'px';
    cursor.style.top  = my + 'px';
  });

  // Smooth follower animation loop
  function animateCursor() {
    fx = lerp(fx, mx, 0.12);
    fy = lerp(fy, my, 0.12);
    follower.style.left = fx + 'px';
    follower.style.top  = fy + 'px';

    gx = lerp(gx, mx, 0.06);
    gy = lerp(gy, my, 0.06);
    glow.style.left = gx + 'px';
    glow.style.top  = gy + 'px';

    rafId = requestAnimationFrame(animateCursor);
  }
  rafId = requestAnimationFrame(animateCursor);

  // Hover state on interactive elements
  const hoverTargets = 'a, button, .btn, .skill-card, .photo-item, .book-card, .achievement-card, .project-card, .blog-card, input, textarea';

  on(document, 'mouseover', (e) => {
    if (e.target.closest(hoverTargets)) {
      document.body.classList.add('cursor-hover');
    }
  });

  on(document, 'mouseout', (e) => {
    if (e.target.closest(hoverTargets)) {
      document.body.classList.remove('cursor-hover');
    }
  });

  // Hide cursor when leaving window
  on(document, 'mouseleave', () => {
    cursor.style.opacity = '0';
    follower.style.opacity = '0';
  });

  on(document, 'mouseenter', () => {
    cursor.style.opacity = '1';
    follower.style.opacity = '0.5';
  });

  // Cleanup on page hide
  on(document, 'visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(rafId);
    else rafId = requestAnimationFrame(animateCursor);
  });
}

/* ─── 4. SCROLL PROGRESS BAR ──────────────────────────────── */

function initScrollProgress() {
  const bar = qs('#scroll-bar');
  if (!bar) return;

  function updateProgress() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? clamp((scrollTop / docHeight) * 100, 0, 100) : 0;
    bar.style.width = pct + '%';
  }

  on(window, 'scroll', updateProgress, { passive: true });
  updateProgress();
}

/* ─── 5. NAVBAR ────────────────────────────────────────────── */

function initNavbar() {
  const navbar  = qs('#navbar');
  const menuBtn = qs('#menu-btn');
  const mobileMenu = qs('#mobile-menu');
  const menuClose  = qs('#menu-close');
  if (!navbar) return;

  // Sticky + scrolled state
  let lastScroll = 0;

  function handleNavScroll() {
    const y = window.scrollY;

    // Add .scrolled for glass effect after 60px
    if (y > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    // Hide navbar on fast scroll down, show on scroll up
    if (y > 300) {
      if (y > lastScroll + 8) {
        navbar.style.transform = 'translateY(-100%)';
      } else if (y < lastScroll - 4) {
        navbar.style.transform = 'translateY(0)';
      }
    } else {
      navbar.style.transform = 'translateY(0)';
    }

    lastScroll = y;
  }

  navbar.style.transition = 'transform 0.4s cubic-bezier(0.16,1,0.3,1), background 0.4s, backdrop-filter 0.4s, box-shadow 0.4s';
  on(window, 'scroll', handleNavScroll, { passive: true });

  // Active nav link highlight
  const sections = qsa('section[id]');
  const navLinks = qsa('.nav-links a');

  function updateActiveNav() {
    const scrollMid = window.scrollY + window.innerHeight / 2;

    sections.forEach(sec => {
      const top    = sec.offsetTop;
      const bottom = top + sec.offsetHeight;

      if (scrollMid >= top && scrollMid < bottom) {
        navLinks.forEach(a => a.classList.remove('active'));
        const match = navLinks.find(a => a.getAttribute('href') === '#' + sec.id);
        if (match) match.classList.add('active');
      }
    });
  }

  on(window, 'scroll', debounce(updateActiveNav, 50), { passive: true });

  // Mobile menu
  if (menuBtn && mobileMenu) {
    function openMenu() {
      mobileMenu.classList.add('open');
      menuBtn.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
      menuClose && menuClose.focus();
    }

    function closeMenu() {
      mobileMenu.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
      menuBtn.focus();
    }

    on(menuBtn, 'click', openMenu);
    on(menuClose, 'click', closeMenu);

    // Close on link click
    qsa('a', mobileMenu).forEach(a => on(a, 'click', closeMenu));

    // Close on backdrop click
    on(mobileMenu, 'click', (e) => {
      if (e.target === mobileMenu) closeMenu();
    });

    // Close on Escape
    on(document, 'keydown', (e) => {
      if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
        closeMenu();
      }
    });
  }
}

/* ─── 6. SMOOTH ANCHOR NAVIGATION ─────────────────────────── */

function initSmoothScroll() {
  // Handle all anchor links pointing to #sections
  on(document, 'click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;

    const href = link.getAttribute('href');
    if (!href || href === '#') return;

    const target = qs(href);
    if (!target) return;

    e.preventDefault();

    const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 72;
    const top = target.getBoundingClientRect().top + window.scrollY - navH;

    window.scrollTo({ top, behavior: 'smooth' });

    // Update URL hash without jumping
    history.pushState(null, '', href);
  });
}

/* ─── 7. INTERSECTION OBSERVER — SCROLL REVEAL ─────────────── */

function initScrollReveal() {
  const targets = qsa('.reveal, .reveal-left, .reveal-right, .reveal-text');
  if (!targets.length) return;

  // Skip animations for reduced-motion users
  if (prefersReducedMotion()) {
    targets.forEach(el => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          // Unobserve after reveal for performance
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -60px 0px'
    }
  );

  targets.forEach(el => observer.observe(el));
}

/* ─── 8. HERO — ANIMATED COUNTER STATS ────────────────────── */

function initCounters() {
  const counters = qsa('.stat-num[data-count]');
  if (!counters.length) return;

  if (prefersReducedMotion()) {
    counters.forEach(el => {
      el.textContent = el.dataset.count;
    });
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;

        const el     = entry.target;
        const target = parseInt(el.dataset.count, 10);
        const duration = 1800; // ms
        const start    = performance.now();

        function tick(now) {
          const elapsed = now - start;
          const progress = clamp(elapsed / duration, 0, 1);
          // Ease out cubic
          const eased = 1 - Math.pow(1 - progress, 3);
          el.textContent = Math.round(eased * target);

          if (progress < 1) {
            requestAnimationFrame(tick);
          } else {
            el.textContent = target;
          }
        }

        requestAnimationFrame(tick);
        observer.unobserve(el);
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach(el => observer.observe(el));
}

/* ─── 9. HERO — FLOATING PARTICLES ────────────────────────── */

function initParticles() {
  const container = qs('#particles');
  if (!container || prefersReducedMotion()) return;

  const COUNT = 22;

  for (let i = 0; i < COUNT; i++) {
    const p = document.createElement('div');
    p.className = 'particle';

    // Random horizontal position
    p.style.left = Math.random() * 100 + '%';

    // Random size (1px – 4px)
    const size = 1 + Math.random() * 3;
    p.style.width  = size + 'px';
    p.style.height = size + 'px';

    // Random duration (6s – 14s) and delay
    const dur   = 6 + Math.random() * 8;
    const delay = -(Math.random() * dur); // negative delay = already in progress
    p.style.setProperty('--dur',   dur   + 's');
    p.style.setProperty('--delay', delay + 's');

    // Random opacity multiplier
    p.style.opacity = (0.3 + Math.random() * 0.5).toString();

    container.appendChild(p);
  }
}

/* ─── 10. PARALLAX ON HERO VISUAL ─────────────────────────── */

function initParallax() {
  if (prefersReducedMotion() || isTouchDevice()) return;

  const heroVisual = qs('.hero-visual');
  const heroBg     = qs('.hero-bg');
  if (!heroVisual && !heroBg) return;

  let ticking = false;

  on(window, 'scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const y = window.scrollY;
        const heroH = qs('.hero')?.offsetHeight || window.innerHeight;

        if (y < heroH) {
          const pct = y / heroH;

          if (heroVisual) {
            heroVisual.style.transform = `translateY(${y * 0.08}px)`;
          }

          if (heroBg) {
            // Blobs move at different parallax speeds
            const blobs = qsa('.blob', heroBg);
            blobs[0] && (blobs[0].style.transform = `translate(${y * 0.04}px, ${-y * 0.06}px) scale(1)`);
            blobs[1] && (blobs[1].style.transform = `translate(${-y * 0.03}px, ${y * 0.05}px) scale(1)`);
          }
        }

        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
}

/* ─── 11. MAGNETIC BUTTONS ─────────────────────────────────── */

function initMagneticButtons() {
  if (prefersReducedMotion() || isTouchDevice()) return;

  const magnetics = qsa('.magnetic');

  magnetics.forEach(btn => {
    on(btn, 'mousemove', (e) => {
      const rect   = btn.getBoundingClientRect();
      const cx     = rect.left + rect.width  / 2;
      const cy     = rect.top  + rect.height / 2;
      const dx     = (e.clientX - cx) * 0.35;
      const dy     = (e.clientY - cy) * 0.35;

      btn.style.transform = `translate(${dx}px, ${dy}px)`;
    });

    on(btn, 'mouseleave', () => {
      btn.style.transform = '';
    });
  });
}

/* ─── 12. SKILLS BAR ANIMATION ─────────────────────────────── */

function initSkillBars() {
  const skillCards = qsa('.skill-card');
  if (!skillCards.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;

        const fill = qs('.skill-fill', entry.target);
        if (fill) {
          const width = fill.dataset.width || '80';

          // Trigger reflow then animate
          requestAnimationFrame(() => {
            fill.style.width = (prefersReducedMotion() ? width : '0') + '%';

            if (!prefersReducedMotion()) {
              // Small delay so the reveal animation completes first
              setTimeout(() => {
                fill.style.width = width + '%';
              }, 200);
            }
          });
        }

        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.3 }
  );

  skillCards.forEach(card => observer.observe(card));
}

/* ─── 13. TESTIMONIALS SLIDER ──────────────────────────────── */

function initTestimonials() {
  const track  = qs('#testimonials-track');
  const slides = qsa('.testimonial-slide', track);
  const dotsContainer = qs('#testi-dots');
  const prevBtn = qs('#testi-prev');
  const nextBtn = qs('#testi-next');

  if (!track || !slides.length) return;

  let current = 0;
  let autoplayTimer;
  const AUTOPLAY_DELAY = 5000;

  // Build dots
  const dots = slides.map((_, i) => {
    const btn = document.createElement('button');
    btn.className = 'testi-dot' + (i === 0 ? ' active' : '');
    btn.setAttribute('aria-label', `Go to testimonial ${i + 1}`);
    btn.setAttribute('type', 'button');
    on(btn, 'click', () => goTo(i));
    dotsContainer && dotsContainer.appendChild(btn);
    return btn;
  });

  function goTo(index) {
    // Wrap around
    current = ((index % slides.length) + slides.length) % slides.length;
    track.style.transform = `translateX(-${current * 100}%)`;

    // Update dots
    dots.forEach((d, i) => d.classList.toggle('active', i === current));

    // ARIA live announcement
    const slide = slides[current];
    slide.setAttribute('aria-current', 'true');
    slides.forEach((s, i) => {
      if (i !== current) s.removeAttribute('aria-current');
    });

    // Restart autoplay on manual interaction
    restartAutoplay();
  }

  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  // Autoplay
  function startAutoplay() {
    autoplayTimer = setInterval(next, AUTOPLAY_DELAY);
  }

  function restartAutoplay() {
    clearInterval(autoplayTimer);
    startAutoplay();
  }

  // Pause on hover/focus
  const sliderEl = qs('#testimonials-slider');
  if (sliderEl) {
    on(sliderEl, 'mouseenter', () => clearInterval(autoplayTimer));
    on(sliderEl, 'focusin',    () => clearInterval(autoplayTimer));
    on(sliderEl, 'mouseleave', startAutoplay);
    on(sliderEl, 'focusout',   startAutoplay);
  }

  on(prevBtn, 'click', prev);
  on(nextBtn, 'click', next);

  // Keyboard navigation
  on(sliderEl, 'keydown', (e) => {
    if (e.key === 'ArrowLeft')  { prev(); e.preventDefault(); }
    if (e.key === 'ArrowRight') { next(); e.preventDefault(); }
  });

  // Touch / swipe support
  let touchStartX = 0;
  on(track, 'touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });

  on(track, 'touchend', (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 50) {
      dx < 0 ? next() : prev();
    }
  }, { passive: true });

  // Init
  goTo(0);
  startAutoplay();
}

/* ─── 14. PHOTOGRAPHY LIGHTBOX ─────────────────────────────── */

function initLightbox() {
  const gallery  = qs('#photo-gallery');
  const lightbox = qs('#lightbox');
  const imgWrap  = qs('#lightbox-img-wrap');
  const caption  = qs('#lightbox-caption');
  const closeBtn = qs('#lightbox-close');
  const prevBtn  = qs('#lightbox-prev');
  const nextBtn  = qs('#lightbox-next');

  if (!gallery || !lightbox) return;

  const items = qsa('.photo-item', gallery);
  let currentIndex = 0;
  let previousFocus = null; // For focus restoration

  function getItemContent(item) {
    const inner = qs('.photo-inner', item);
    return inner ? inner.innerHTML : '';
  }

  function openLightbox(index) {
    currentIndex = index;
    previousFocus = document.activeElement;

    updateLightboxContent();
    lightbox.removeAttribute('hidden');

    // Slight delay to allow display:flex before triggering opacity
    requestAnimationFrame(() => {
      lightbox.style.opacity = '1';
    });

    document.body.style.overflow = 'hidden';
    closeBtn && closeBtn.focus();
  }

  function closeLightbox() {
    lightbox.style.opacity = '0';

    setTimeout(() => {
      lightbox.setAttribute('hidden', '');
      document.body.style.overflow = '';
      if (previousFocus) previousFocus.focus();
    }, 400);
  }

  function updateLightboxContent() {
    const item = items[currentIndex];
    if (!item || !imgWrap) return;

    imgWrap.innerHTML = getItemContent(item);

    const title = item.dataset.title || '';
    if (caption) caption.textContent = title;

    // Update nav button visibility
    if (prevBtn) prevBtn.style.display = items.length > 1 ? '' : 'none';
    if (nextBtn) nextBtn.style.display = items.length > 1 ? '' : 'none';
  }

  function showPrev() {
    currentIndex = ((currentIndex - 1) + items.length) % items.length;
    updateLightboxContent();
  }

  function showNext() {
    currentIndex = (currentIndex + 1) % items.length;
    updateLightboxContent();
  }

  // Open on click / enter
  items.forEach((item, i) => {
    on(item, 'click', () => openLightbox(i));
    on(item, 'keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(i);
      }
    });
  });

  // Controls
  on(closeBtn, 'click', closeLightbox);
  on(prevBtn,  'click', showPrev);
  on(nextBtn,  'click', showNext);

  // Click outside content to close
  on(lightbox, 'click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  // Keyboard navigation
  on(document, 'keydown', (e) => {
    if (lightbox.hasAttribute('hidden')) return;
    switch (e.key) {
      case 'Escape':     closeLightbox(); break;
      case 'ArrowLeft':  showPrev();      break;
      case 'ArrowRight': showNext();      break;
    }
  });

  // Touch swipe
  let swipeStartX = 0;
  on(lightbox, 'touchstart', (e) => {
    swipeStartX = e.touches[0].clientX;
  }, { passive: true });

  on(lightbox, 'touchend', (e) => {
    const dx = e.changedTouches[0].clientX - swipeStartX;
    if (Math.abs(dx) > 60) {
      dx < 0 ? showNext() : showPrev();
    }
  }, { passive: true });
}

/* ─── 15. DARK MODE TOGGLE ─────────────────────────────────── */

function initDarkMode() {
  const btn  = qs('#dark-mode-toggle');
  const html = document.documentElement;
  if (!btn) return;

  const STORAGE_KEY = 'apurwa-theme';

  // Respect OS preference on first visit
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const stored      = localStorage.getItem(STORAGE_KEY);

  let isDark = stored ? stored === 'dark' : prefersDark;

  function applyTheme(dark) {
    html.setAttribute('data-theme', dark ? 'dark' : 'light');
    btn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    btn.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
    // Update icon
    const icon = qs('.theme-icon', btn);
    if (icon) icon.textContent = dark ? '○' : '◐';
    localStorage.setItem(STORAGE_KEY, dark ? 'dark' : 'light');
  }

  applyTheme(isDark);

  on(btn, 'click', () => {
    isDark = !isDark;

    // Add transition class for smooth color switch
    html.classList.add('theme-transitioning');
    applyTheme(isDark);

    setTimeout(() => {
      html.classList.remove('theme-transitioning');
    }, 700);
  });

  // Listen to OS theme changes
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    if (!localStorage.getItem(STORAGE_KEY)) {
      isDark = e.matches;
      applyTheme(isDark);
    }
  });
}

/* ─── 16. MUSIC TOGGLE — WEB AUDIO API AMBIENT ENGINE ──────── */
/*
 * Generates a peaceful procedural ambient soundscape entirely in
 * the browser using the Web Audio API — no external files needed.
 *
 * Sound design:
 *  • Soft pad chords  — sine + triangle oscillators, slow LFO vibrato
 *  • Gentle sub-bass  — low-frequency sine drone
 *  • Pink noise layer — filtered white noise for air/texture
 *  • Slow chord cycle — pentatonic intervals that feel meditative
 *  • Master reverb    — convolution-style long decay via feedback delay
 *  • Master gain fade — smooth fade-in / fade-out on toggle
 */

function initMusicToggle() {
  const btn = qs('#music-toggle');
  if (!btn) return;

  let audioCtx    = null;   // AudioContext — created on first user gesture
  let masterGain  = null;   // master volume node
  let isPlaying   = false;
  let activeNodes = [];     // all running source nodes for cleanup

  // ── Visual helpers ──────────────────────────────────────────
  function updateBtn(playing) {
    const icon = qs('.music-icon', btn);
    if (icon) icon.textContent = playing ? '♫' : '♪';
    btn.setAttribute('aria-label',  playing ? 'Pause ambient music' : 'Play ambient music');
    btn.setAttribute('aria-pressed', String(playing));
    btn.title = playing ? 'Pause ambient music' : 'Play ambient music';
  }

  // ── Build pink noise buffer (2-second loopable) ─────────────
  function createPinkNoiseBuffer(ctx) {
    const bufLen     = ctx.sampleRate * 2;
    const buffer     = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data       = buffer.getChannelData(0);
    let b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0;
    for (let i = 0; i < bufLen; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886*b0 + white*0.0555179;
      b1 = 0.99332*b1 + white*0.0750759;
      b2 = 0.96900*b2 + white*0.1538520;
      b3 = 0.86650*b3 + white*0.3104856;
      b4 = 0.55000*b4 + white*0.5329522;
      b5 = -0.7616*b5 - white*0.0168980;
      data[i] = (b0+b1+b2+b3+b4+b5+b6 + white*0.5362) / 7;
      b6 = white * 0.115926;
    }
    return buffer;
  }

  // ── Start ambient engine ─────────────────────────────────────
  function startAmbient() {
    // Create AudioContext on first call (requires user gesture)
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) { showToast('Audio not supported in this browser'); return; }
      audioCtx = new AC();
    }

    if (audioCtx.state === 'suspended') audioCtx.resume();

    const ctx = audioCtx;
    const now = ctx.currentTime;
    activeNodes = [];

    // ── Master gain with fade-in ──────────────────────────────
    masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0, now);
    masterGain.gain.linearRampToValueAtTime(0.72, now + 3.5); // 3.5s fade-in
    masterGain.connect(ctx.destination);

    // ── Long feedback delay (reverb simulation) ───────────────
    const delay1 = ctx.createDelay(4);
    const delay2 = ctx.createDelay(3);
    delay1.delayTime.value = 1.8;
    delay2.delayTime.value = 2.4;
    const feedGain1 = ctx.createGain(); feedGain1.gain.value = 0.38;
    const feedGain2 = ctx.createGain(); feedGain2.gain.value = 0.28;
    delay1.connect(feedGain1); feedGain1.connect(delay1);
    delay2.connect(feedGain2); feedGain2.connect(delay2);
    delay1.connect(masterGain);
    delay2.connect(masterGain);

    // Shared reverb send gain
    const reverbSend = ctx.createGain();
    reverbSend.gain.value = 0.45;
    reverbSend.connect(delay1);
    reverbSend.connect(delay2);

    // ── High-pass + Low-pass for overall warmth ───────────────
    const hiPass = ctx.createBiquadFilter();
    hiPass.type = 'highpass'; hiPass.frequency.value = 60;
    const loPass = ctx.createBiquadFilter();
    loPass.type = 'lowpass'; loPass.frequency.value = 3800;
    hiPass.connect(loPass);
    loPass.connect(masterGain);
    loPass.connect(reverbSend);

    // ── Helper: create a soft pad oscillator ─────────────────
    function makePad(freq, type, gainVal, detune = 0) {
      const osc  = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type            = type;
      osc.frequency.value = freq;
      osc.detune.value    = detune;
      gain.gain.value     = gainVal;

      // Slow LFO vibrato
      const lfo      = ctx.createOscillator();
      const lfoGain  = ctx.createGain();
      lfo.frequency.value  = 0.18 + Math.random() * 0.12; // 0.18–0.30 Hz
      lfoGain.gain.value   = 2.8;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfo.start();
      activeNodes.push(lfo);

      osc.connect(gain);
      gain.connect(hiPass);
      osc.start();
      activeNodes.push(osc);
      return { osc, gain };
    }

    // ── Pentatonic chord: C3 – E3 – G3 – B3 – D4 – G4 ───────
    // Frequencies (Hz) tuned to a peaceful C-major pentatonic
    const chordFreqs = [
      { f: 130.81, t: 'sine',     g: 0.14, d: 0    }, // C3
      { f: 164.81, t: 'sine',     g: 0.10, d: 4    }, // E3
      { f: 196.00, t: 'triangle', g: 0.09, d: -3   }, // G3
      { f: 246.94, t: 'sine',     g: 0.07, d: 6    }, // B3
      { f: 293.66, t: 'triangle', g: 0.06, d: -5   }, // D4
      { f: 392.00, t: 'sine',     g: 0.055, d: 3   }, // G4
      // Slight detuned layers for warmth / chorus effect
      { f: 130.81, t: 'sine',     g: 0.05, d: -8   }, // C3 detuned
      { f: 196.00, t: 'sine',     g: 0.04, d: 12   }, // G3 detuned
    ];

    chordFreqs.forEach(({ f, t, g, d }) => makePad(f, t, g, d));

    // ── Sub-bass drone — very gentle, felt more than heard ────
    const sub      = ctx.createOscillator();
    const subGain  = ctx.createGain();
    sub.type            = 'sine';
    sub.frequency.value = 65.41; // C2
    subGain.gain.value  = 0.10;
    sub.connect(subGain);
    subGain.connect(masterGain);
    sub.start();
    activeNodes.push(sub);

    // ── Pink noise — soft air texture ─────────────────────────
    const noiseBuffer = createPinkNoiseBuffer(ctx);
    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    noiseSource.loop   = true;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type            = 'bandpass';
    noiseFilter.frequency.value = 800;
    noiseFilter.Q.value         = 0.4;

    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.018; // very subtle air

    noiseSource.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(masterGain);
    noiseSource.start();
    activeNodes.push(noiseSource);

    // ── Slow chord envelope modulation (every ~12s) ───────────
    // Gently swell individual voices for a breathing quality
    let swellInterval;
    const padGains = activeNodes
      .filter(n => n._gainNode)
      .map(n => n._gainNode);

    // Instead, grab masterGain and do a global gentle pulse
    let swellDir = 1;
    swellInterval = setInterval(() => {
      if (!masterGain) { clearInterval(swellInterval); return; }
      const t = ctx.currentTime;
      const cur = masterGain.gain.value;
      const target = swellDir > 0
        ? Math.min(cur * 1.08, 0.85)
        : Math.max(cur * 0.93, 0.55);
      masterGain.gain.linearRampToValueAtTime(target, t + 6);
      swellDir *= -1;
    }, 12000);
    activeNodes._swellInterval = swellInterval;

    showToast('♫ Ambient music on');
  }

  // ── Stop ambient engine ──────────────────────────────────────
  function stopAmbient() {
    if (!masterGain || !audioCtx) return;

    const ctx = audioCtx;
    const now = ctx.currentTime;

    // Fade out master gain over 2s then stop all nodes
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(masterGain.gain.value, now);
    masterGain.gain.linearRampToValueAtTime(0, now + 2.0);

    // Clear swell interval
    if (activeNodes._swellInterval) {
      clearInterval(activeNodes._swellInterval);
    }

    // Stop all oscillators and sources after fade
    setTimeout(() => {
      activeNodes.forEach(node => {
        try { node.stop && node.stop(); } catch (_) {}
      });
      activeNodes = [];
      masterGain  = null;
    }, 2100);

    showToast('♪ Music off');
  }

  // ── Button click handler ──────────────────────────────────────
  on(btn, 'click', () => {
    isPlaying = !isPlaying;
    updateBtn(isPlaying);
    if (isPlaying) {
      startAmbient();
    } else {
      stopAmbient();
    }
  });

  // ── Handle page visibility — pause when tab hidden ───────────
  on(document, 'visibilitychange', () => {
    if (!audioCtx) return;
    if (document.hidden) {
      audioCtx.suspend();
    } else if (isPlaying) {
      audioCtx.resume();
    }
  });

  updateBtn(false);
}

/* Toast notification helper */
function showToast(msg, duration = 2200) {
  let toast = qs('#toast-notification');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast-notification';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    Object.assign(toast.style, {
      position: 'fixed',
      bottom: '5rem',
      left: '50%',
      transform: 'translateX(-50%) translateY(20px)',
      background: 'var(--color-text)',
      color: 'var(--color-primary)',
      padding: '0.7em 1.5em',
      borderRadius: '100px',
      fontFamily: 'var(--font-button)',
      fontSize: '0.8rem',
      letterSpacing: '0.05em',
      zIndex: '9998',
      opacity: '0',
      transition: 'opacity 0.3s ease, transform 0.3s ease',
      pointerEvents: 'none',
      whiteSpace: 'nowrap',
    });
    document.body.appendChild(toast);
  }

  toast.textContent = msg;
  requestAnimationFrame(() => {
    toast.style.opacity = '1';
    toast.style.transform = 'translateX(-50%) translateY(0)';
  });

  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(-50%) translateY(20px)';
  }, duration);
}

/* ─── 17. CONTACT FORM ─────────────────────────────────────── */

function initContactForm() {
  const form   = qs('#contact-form');
  const status = qs('#form-status');
  if (!form) return;

  on(form, 'submit', async (e) => {
    e.preventDefault();

    const submitBtn = qs('[type="submit"]', form);
    const data = new FormData(form);

    // Basic client-side validation
    const name    = data.get('name')?.trim();
    const email   = data.get('email')?.trim();
    const subject = data.get('subject')?.trim();
    const message = data.get('message')?.trim();

    if (!name || !email || !subject || !message) {
      setStatus('error', 'Please fill in all fields.');
      return;
    }

    // Simple email regex
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setStatus('error', 'Please enter a valid email address.');
      return;
    }

    // Loading state
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending...';
    setStatus('', '');

    // Simulate send (replace with real endpoint or Formspree)
    await new Promise(resolve => setTimeout(resolve, 1500));

    // On success
    form.reset();
    submitBtn.disabled = false;
    submitBtn.textContent = 'Send Message';
    setStatus('success', '✓ Message sent! I\'ll get back to you soon.');

    // Clear status after 5s
    setTimeout(() => setStatus('', ''), 5000);
  });

  function setStatus(type, msg) {
    if (!status) return;
    status.textContent = msg;
    status.className = 'form-status' + (type ? ' ' + type : '');
  }

  // Real-time input styling
  qsa('input, textarea', form).forEach(input => {
    on(input, 'invalid', (e) => {
      e.preventDefault();
      input.style.borderColor = '#ef4444';
    });

    on(input, 'input', () => {
      input.style.borderColor = '';
    });
  });
}

/* ─── 18. BACK TO TOP ──────────────────────────────────────── */

function initBackToTop() {
  const btn = qs('#back-to-top');
  if (!btn) return;

  on(window, 'scroll', () => {
    if (window.scrollY > 500) {
      btn.classList.add('visible');
    } else {
      btn.classList.remove('visible');
    }
  }, { passive: true });

  on(btn, 'click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ─── 19. FOOTER YEAR ──────────────────────────────────────── */

function initFooterYear() {
  const el = qs('#footer-year');
  if (el) el.textContent = new Date().getFullYear();
}

/* ─── 20. PAGE TRANSITION ──────────────────────────────────── */

function initPageTransition() {
  // Add a thin gold bar sweep on initial load for polish
  const bar = document.createElement('div');
  bar.setAttribute('aria-hidden', 'true');
  Object.assign(bar.style, {
    position: 'fixed',
    top: '0',
    left: '-100%',
    width: '100%',
    height: '3px',
    background: 'linear-gradient(90deg, #D4AF37, #F5D76E, #D4AF37)',
    zIndex: '100000',
    transition: 'left 0.6s cubic-bezier(0.16,1,0.3,1)',
  });
  document.body.appendChild(bar);

  requestAnimationFrame(() => {
    bar.style.left = '0';
    setTimeout(() => {
      bar.style.opacity = '0';
      bar.style.transition += ', opacity 0.4s ease';
      setTimeout(() => bar.remove(), 400);
    }, 700);
  });
}

/* ─── 21. KEYBOARD & ACCESSIBILITY ────────────────────────── */

function initA11y() {
  // Tab trap for mobile menu
  // Focus visible class for keyboard users
  on(document, 'keydown', (e) => {
    if (e.key === 'Tab') {
      document.body.classList.add('keyboard-nav');
    }
  });

  on(document, 'mousedown', () => {
    document.body.classList.remove('keyboard-nav');
  });

  // Skip to main content link
  const skipLink = document.createElement('a');
  skipLink.href = '#hero';
  skipLink.textContent = 'Skip to main content';
  skipLink.setAttribute('class', 'skip-link');
  Object.assign(skipLink.style, {
    position: 'fixed',
    top: '-100px',
    left: '1rem',
    zIndex: '999999',
    background: 'var(--color-accent)',
    color: 'var(--color-text)',
    padding: '0.75em 1.5em',
    borderRadius: '0 0 8px 8px',
    fontFamily: 'var(--font-button)',
    fontSize: '0.875rem',
    fontWeight: '600',
    transition: 'top 0.3s ease',
    textDecoration: 'none',
  });

  on(skipLink, 'focus', () => { skipLink.style.top = '0'; });
  on(skipLink, 'blur',  () => { skipLink.style.top = '-100px'; });

  document.body.prepend(skipLink);
}

/* ─── 22. EXTRA: HERO TEXT CHARACTER SPLIT ANIMATION ────────── */

function initHeroTextReveal() {
  if (prefersReducedMotion()) return;

  // The hero-line elements already animate via CSS keyframes.
  // This adds a subtle character stagger for the headline lines
  // after the main slide-up is complete.

  const lines = qsa('.hero-line');
  lines.forEach((line, lineIdx) => {
    const text = line.textContent;
    // Wait for CSS slide-up to finish, then split into spans
    const cssDelay = 1900 + lineIdx * 200; // match CSS animation delay

    setTimeout(() => {
      // Already visible from CSS animation; now add char hover effect
      line.innerHTML = text
        .split('')
        .map((ch, i) => {
          const isSpace = ch === ' ';
          return isSpace
            ? '<span style="display:inline-block;width:0.3em">&nbsp;</span>'
            : `<span class="hero-char" style="display:inline-block;transition:transform 0.3s cubic-bezier(0.34,1.56,0.64,1) ${i * 15}ms, color 0.3s ease">${ch}</span>`;
        })
        .join('');

      // Add hover wiggle to individual chars
      qsa('.hero-char', line).forEach(span => {
        on(span, 'mouseenter', () => {
          span.style.transform = 'translateY(-4px)';
          span.style.color = 'var(--color-accent)';
        });
        on(span, 'mouseleave', () => {
          span.style.transform = '';
          span.style.color = '';
        });
      });
    }, cssDelay + 800);
  });
}

/* ─── 23. EXTRA: BOOK CARD 3D MOUSE TRACKING ───────────────── */

function initBook3D() {
  if (prefersReducedMotion() || isTouchDevice()) return;

  const bookWrappers = qsa('.book-3d-wrapper');

  bookWrappers.forEach(wrapper => {
    const book = qs('.book-3d', wrapper);
    if (!book) return;

    on(wrapper, 'mousemove', (e) => {
      const rect = wrapper.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width  - 0.5; // -0.5 to 0.5
      const y = (e.clientY - rect.top)  / rect.height - 0.5;

      const rotY = x * 30; // max 15deg each side
      const rotX = -y * 20;

      book.style.transform = `rotateY(${rotY}deg) rotateX(${rotX}deg) scale(1.04)`;
    });

    on(wrapper, 'mouseleave', () => {
      book.style.transform = 'rotateY(-20deg) rotateX(5deg)';
    });

    on(wrapper, 'mouseenter', () => {
      book.style.transition = 'transform 0.15s ease';
    });
  });
}

/* ─── 24. EXTRA: ACHIEVEMENT CARD TILT ─────────────────────── */

function initCardTilt() {
  if (prefersReducedMotion() || isTouchDevice()) return;

  const cards = qsa('.achievement-card, .skill-card, .project-card');

  cards.forEach(card => {
    on(card, 'mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / (rect.width / 2);
      const dy = (e.clientY - cy) / (rect.height / 2);

      card.style.transform = `translateY(-6px) rotateX(${-dy * 4}deg) rotateY(${dx * 4}deg)`;
      card.style.transition = 'transform 0.1s ease';
    });

    on(card, 'mouseleave', () => {
      card.style.transform = '';
      card.style.transition = 'transform 0.5s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.4s ease';
    });
  });
}

/* ─── 25. LAZY LOADING IMAGES ──────────────────────────────── */

function initLazyLoading() {
  // Native lazy loading for any <img> elements
  qsa('img[data-src]').forEach(img => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        img.src = img.dataset.src;
        img.removeAttribute('data-src');
        observer.unobserve(img);
      }
    }, { rootMargin: '200px' });

    observer.observe(img);
  });
}

/* ─── 26. INIT ─────────────────────────────────────────────── */

/**
 * Boot all modules in the correct order.
 * Critical (visual) modules run first; non-critical run deferred.
 */
function init() {
  // Critical — run immediately
  initPreloader();
  initDarkMode();
  initFooterYear();
  initPageTransition();

  // DOM-ready interactions
  initScrollProgress();
  initNavbar();
  initSmoothScroll();
  initBackToTop();
  initA11y();

  // Animations & effects
  if (!prefersReducedMotion()) {
    initCursor();
    initParticles();
    initParallax();
    initMagneticButtons();
    initHeroTextReveal();
    initBook3D();
    initCardTilt();
  }

  // Scroll-triggered
  initScrollReveal();
  initCounters();
  initSkillBars();

  // Feature modules
  initTestimonials();
  initLightbox();
  initContactForm();
  initMusicToggle();
  initLazyLoading();

  console.log('%c✦ Apurwa Mittal Portfolio · Loaded', 'color:#D4AF37;font-family:serif;font-size:14px;');
}

/* Run on DOM ready */
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
