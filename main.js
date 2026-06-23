/* ===================================
   CERRAJERÍA VÍCTOR 24H – MAIN JS
   =================================== */

(function () {
  'use strict';

  /* ---- Config ---- */
  const CONFIG = {
    phone1:         '+34632674438',
    phone2:         '+34603530541',
    whatsapp1:      '34632674438',
    whatsapp2:      '34603530541',
    whatsappMsg:    'Hola, necesito un cerrajero urgente. ¿Pueden ayudarme?',
    email:          'cerrajerosbarcelona483@gmail.com',
    locationName:   'Badalona, Barcelona',
    locationCoords: 'Rafael de Casanova 2, 08913',
    mapEmbedUrl:    'https://maps.google.com/maps?q=Rafael+de+Casanova+2+Badalona+08913&output=embed&z=16&hl=es',
  };

  /* ---- WhatsApp URL builder ---- */
  function buildWhatsAppUrl(number) {
    const msg = encodeURIComponent(CONFIG.whatsappMsg);
    return `https://wa.me/${number}?text=${msg}`;
  }

  /* ---- Patch all WhatsApp anchors ---- */
  function initWhatsApp() {
    /* Los enlaces genéricos #whatsapp-link van al primer número */
    const url1 = buildWhatsAppUrl(CONFIG.whatsapp1);
    document.querySelectorAll('a[href="#whatsapp-link"]').forEach(el => {
      el.href   = url1;
      el.target = '_blank';
      el.rel    = 'noopener noreferrer';
    });
    /* Los específicos del segundo número */
    const url2 = buildWhatsAppUrl(CONFIG.whatsapp2);
    document.querySelectorAll('a[href="#whatsapp-link-2"]').forEach(el => {
      el.href   = url2;
      el.target = '_blank';
      el.rel    = 'noopener noreferrer';
    });
  }

  /* ---- Header scroll shadow ---- */
  function initHeaderScroll() {
    const header = document.getElementById('header');
    if (!header) return;
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---- Mobile hamburger menu ---- */
  function initMobileMenu() {
    const btn = document.getElementById('hamburger');
    const nav = document.getElementById('mobile-nav');
    if (!btn || !nav) return;

    btn.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      btn.classList.toggle('active', open);
      btn.setAttribute('aria-expanded', open);
      nav.setAttribute('aria-hidden', !open);
    });

    // Close on link click
    nav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        nav.classList.remove('open');
        btn.classList.remove('active');
        btn.setAttribute('aria-expanded', false);
        nav.setAttribute('aria-hidden', true);
      });
    });
  }

  /* ---- Animated Location Map Card ---- */
  function initLocationMap() {
    const wrapper     = document.getElementById('lmap-wrapper');
    const card        = document.getElementById('lmap-card');
    const embedWrapper = document.getElementById('lmap-embed-wrapper');
    const iframe      = document.getElementById('google-map');
    const placeholder = document.getElementById('lmap-embed-placeholder');
    const closeBtn    = document.getElementById('lmap-embed-close');
    const coordsEl    = document.getElementById('lmap-coords');
    const locationEl  = document.getElementById('lmap-location');

    if (!wrapper || !card) return;

    /* Datos que se actualizarán cuando llegue la dirección real */
    const LOCATION_NAME   = CONFIG.locationName   || 'España';
    const LOCATION_COORDS = CONFIG.locationCoords || 'Dirección por confirmar';

    if (locationEl) locationEl.textContent = LOCATION_NAME;
    if (coordsEl)   coordsEl.textContent   = LOCATION_COORDS;

    let isExpanded = false;
    let rafId = null;

    /* --- Tilt 3D suave con requestAnimationFrame --- */
    let targetRX = 0, targetRY = 0;
    let currentRX = 0, currentRY = 0;

    function lerp(a, b, t) { return a + (b - a) * t; }

    function animateTilt() {
      currentRX = lerp(currentRX, targetRX, 0.12);
      currentRY = lerp(currentRY, targetRY, 0.12);
      card.style.transform = `rotateX(${currentRX}deg) rotateY(${currentRY}deg)`;
      if (Math.abs(currentRX - targetRX) > 0.01 || Math.abs(currentRY - targetRY) > 0.01) {
        rafId = requestAnimationFrame(animateTilt);
      } else {
        card.style.transform = `rotateX(${targetRX}deg) rotateY(${targetRY}deg)`;
        rafId = null;
      }
    }

    wrapper.addEventListener('mousemove', (e) => {
      if (isExpanded) return;
      const rect = card.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      targetRX = -(dy / (rect.height / 2)) * 8;
      targetRY =  (dx / (rect.width  / 2)) * 8;
      if (!rafId) rafId = requestAnimationFrame(animateTilt);
    });

    wrapper.addEventListener('mouseleave', () => {
      targetRX = 0;
      targetRY = 0;
      if (!rafId) rafId = requestAnimationFrame(animateTilt);
    });

    /* --- Expand / collapse la tarjeta + mostrar embed --- */
    function expand() {
      isExpanded = true;
      card.classList.add('expanded');
      targetRX = 0; targetRY = 0;
      if (!rafId) rafId = requestAnimationFrame(animateTilt);

      /* Mostrar embed debajo con pequeño delay */
      setTimeout(() => {
        embedWrapper.classList.add('visible');
        /* Cargar iframe si hay URL */
        if (CONFIG.mapEmbedUrl && iframe) {
          iframe.src = CONFIG.mapEmbedUrl;
          iframe.classList.remove('lmap-iframe--hidden');
          if (placeholder) placeholder.classList.add('hidden');
        }
      }, 300);
    }

    function collapse() {
      isExpanded = false;
      card.classList.remove('expanded');
      embedWrapper.classList.remove('visible');
    }

    card.addEventListener('click', () => {
      isExpanded ? collapse() : expand();
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        collapse();
      });
    }
  }

  /* ---- Intersection Observer – animate cards on scroll ---- */
  function initScrollAnimations() {
    if (!('IntersectionObserver' in window)) return;

    const targets = document.querySelectorAll(
      '.service-card, .stat-card, .review-card, .why__feature, .contact-item'
    );

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-in');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    targets.forEach((el, i) => {
      el.setAttribute('data-delay', Math.min(i % 6 + 1, 6));
      observer.observe(el);
    });
  }

  /* ---- Smooth active nav link highlight ---- */
  function initNavHighlight() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.header__nav a');
    if (!navLinks.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
          });
        }
      });
    }, { threshold: 0.4 });

    sections.forEach(s => observer.observe(s));
  }

  /* ---- Rating bars animated fill ---- */
  function initRatingBars() {
    const bars = document.querySelectorAll('.bar__fill');
    if (!bars.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const targetWidth = entry.target.style.width;
          entry.target.style.width = '0';
          requestAnimationFrame(() => {
            setTimeout(() => { entry.target.style.width = targetWidth; }, 50);
          });
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    bars.forEach(b => observer.observe(b));
  }

  /* ---- Float CTAs hide on footer ---- */
  function initFloatCTAs() {
    const floatCta = document.getElementById('float-cta');
    const footer   = document.querySelector('.footer');
    if (!floatCta || !footer) return;

    const observer = new IntersectionObserver((entries) => {
      floatCta.style.opacity = entries[0].isIntersecting ? '0' : '1';
      floatCta.style.pointerEvents = entries[0].isIntersecting ? 'none' : 'all';
    }, { threshold: 0.1 });

    observer.observe(footer);
  }

  /* ---- Phone number updater ---- */
  function updatePhoneLinks() {
    /* Reemplaza todos los placeholders con el número 1 */
    document.querySelectorAll('a[href="tel:+34911234567"]').forEach(el => {
      el.href = `tel:${CONFIG.phone1}`;
      if (el.textContent.trim() === '+34 911 234 567') {
        el.textContent = '+34 632 67 44 38';
      }
    });
    /* Activa los enlaces del número 2 */
    document.querySelectorAll('a[href="tel:PHONE2"]').forEach(el => {
      el.href = `tel:${CONFIG.phone2}`;
    });
  }

  /* ---- Init all ---- */
  function init() {
    initWhatsApp();
    initHeaderScroll();
    initMobileMenu();
    initLocationMap();
    initScrollAnimations();
    initNavHighlight();
    initRatingBars();
    initFloatCTAs();
    updatePhoneLinks();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
