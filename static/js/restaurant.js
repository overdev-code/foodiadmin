/* =========================================================
   FOODIE ADMIN – Landing Page Scripts (v2)
   Features:
   - Video autoplay on scroll (IntersectionObserver)
   - FAQ accordion
   - Particle canvas (hero)
   - Contact form → WhatsApp
   - Campaign and lead attribution
   - Smooth scroll & active nav tracking
   - Navbar transparency on scroll
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* =============== ANIMACIONES DE ENTRADA =============== */
  const revealTargets = document.querySelectorAll([
    '.hero-body', '.hero-product', '.trust-item', '.sec-head',
    '[data-photo-carousel]', '[data-clients-carousel]', '.step-card', '.feat-row',
    '.billing-showcase', '.bill-card', '.diff-card', '.pricing-toggle', '.price-card',
    '[data-video-carousel]', '.faq-item', '.contact-info', '.contact-form-box', '.footer-inner'
  ].join(', '));

  if (!prefersReducedMotion.matches && 'IntersectionObserver' in window && 'animate' in Element.prototype) {
    const reveals = new Set();
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        observer.unobserve(target);
        if (prefersReducedMotion.matches || target.contains(document.activeElement)) return;

        // El contenido queda visible si el JS no carga o si se desactiva el movimiento.
        const animation = target.animate(
          [{ opacity: .15, translate: '0 20px' }, { opacity: 1, translate: '0 0' }],
          { duration: 560, easing: 'cubic-bezier(.2, .65, .3, 1)' }
        );
        const finish = () => {
          reveals.delete(animation);
          target.removeEventListener('focusin', skip);
        };
        const skip = () => animation.cancel();
        reveals.add(animation);
        animation.onfinish = finish;
        animation.oncancel = finish;
        target.addEventListener('focusin', skip);
      });
    }, { rootMargin: '0px 0px -24px' });
    revealTargets.forEach(target => revealObserver.observe(target));
    prefersReducedMotion.addEventListener('change', () => {
      if (!prefersReducedMotion.matches) return;
      revealObserver.disconnect();
      reveals.forEach(animation => animation.cancel());
    });
  }

  /* =============== THEME SELECTOR =============== */
  const themeToggle = document.getElementById('themeToggle');
  const themeToggleLabel = document.getElementById('themeToggleLabel');
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');

  const applyTheme = (theme, persist = false) => {
    const lightMode = theme === 'light';
    const nextThemeLabel = lightMode ? 'Cambiar al modo oscuro' : 'Cambiar al modo claro';

    document.documentElement.dataset.theme = lightMode ? 'light' : 'dark';
    themeToggle.setAttribute('aria-pressed', String(lightMode));
    themeToggle.setAttribute('aria-label', nextThemeLabel);
    themeToggle.title = nextThemeLabel;
    themeToggleLabel.textContent = nextThemeLabel;
    themeColorMeta?.setAttribute('content', lightMode ? '#f7f5ef' : '#080810');

    if (persist) {
      try {
        localStorage.setItem('foodiadmin-theme', lightMode ? 'light' : 'dark');
      } catch (error) {
        /* El selector sigue funcionando aunque el navegador bloquee el almacenamiento. */
      }
    }
  };

  applyTheme(document.documentElement.dataset.theme);
  themeToggle.addEventListener('click', () => {
    const nextTheme = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    applyTheme(nextTheme, true);
  });

  window.addEventListener('storage', event => {
    if (event.key === 'foodiadmin-theme' && (event.newValue === 'light' || event.newValue === 'dark')) {
      applyTheme(event.newValue);
    }
  });

  /* =============== LEAD ATTRIBUTION =============== */
  const pageParams = new URLSearchParams(window.location.search);
  const campaign = ['utm_source', 'utm_medium', 'utm_campaign'].reduce((values, key) => {
    const value = pageParams.get(key)?.trim().slice(0, 80);
    if (value) values[key] = value;
    return values;
  }, {});
  const campaignLabel = [campaign.utm_source, campaign.utm_medium, campaign.utm_campaign]
    .filter(Boolean)
    .join(' / ');
  const attributionNote = campaignLabel
    ? `Origen: web FoodiAdmin (${campaignLabel}).`
    : 'Origen: web FoodiAdmin.';

  const trackLead = context => {
    const eventData = {
      method: 'WhatsApp',
      content_name: 'FoodiAdmin',
      lead_context: context,
      ...campaign
    };

    if (typeof window.gtag === 'function') {
      window.gtag('event', 'generate_lead', eventData);
    } else {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: 'generate_lead', ...eventData });
    }
  };

  document.querySelectorAll('a[data-lead-context][href*="api.whatsapp.com/send"]').forEach(link => {
    const whatsappUrl = new URL(link.href);
    const message = whatsappUrl.searchParams.get('text') || '';
    whatsappUrl.searchParams.set('text', `${message}\n\n${attributionNote}`);
    link.href = whatsappUrl.toString();
    link.addEventListener('click', () => trackLead(link.dataset.leadContext));
  });

  /* =============== 1. NAVBAR SCROLL =============== */
  const navbar = document.getElementById('navbar');
  const handleNavScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', handleNavScroll, { passive: true });
  handleNavScroll();

  /* =============== 2. HAMBURGER MENU =============== */
  const hamburger = document.getElementById('hamburger');
  const navMenu   = document.getElementById('navMenu');
  const setMenuState = (isOpen) => {
    hamburger.classList.toggle('open', isOpen);
    navMenu.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
    hamburger.setAttribute('aria-label', isOpen ? 'Cerrar menú' : 'Abrir menú');
  };
  hamburger.addEventListener('click', () => {
    setMenuState(!navMenu.classList.contains('open'));
  });
  // Close on link click
  navMenu.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      setMenuState(false);
    });
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') setMenuState(false);
  });

  /* =============== 3. ACTIVE NAV LINK =============== */
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  const activateNavLink = () => {
    let scrollY = window.scrollY + 120;
    sections.forEach(sec => {
      const top = sec.offsetTop;
      const h   = sec.offsetHeight;
      const id  = sec.getAttribute('id');
      if (scrollY >= top && scrollY < top + h) {
        navLinks.forEach(l => {
          l.classList.remove('active');
          l.removeAttribute('aria-current');
        });
        const active = document.querySelector(`.nav-link[href="#${id}"]`);
        if (active) {
          active.classList.add('active');
          active.setAttribute('aria-current', 'location');
        }
      }
    });
  };
  window.addEventListener('scroll', activateNavLink, { passive: true });
  activateNavLink();

  /* =============== 4. FAQ ACCORDION =============== */
  document.querySelectorAll('.faq-q').forEach((btn, index) => {
    const panel = btn.nextElementSibling;
    const questionId = `faq-question-${index + 1}`;
    const panelId = `faq-answer-${index + 1}`;
    btn.id = questionId;
    btn.setAttribute('aria-controls', panelId);
    panel.id = panelId;
    panel.setAttribute('role', 'region');
    panel.setAttribute('aria-labelledby', questionId);
    panel.setAttribute('aria-hidden', 'true');
  });

  /* =============== 4. IDIOMA (FIJO EN ESPAÑOL) =============== */
  const langToggle = document.getElementById('langToggle');
  const html       = document.documentElement;
  let currentLang = 'es';

  function applyLang() {
    currentLang = 'es';
    html.setAttribute('data-lang', 'es');
    html.setAttribute('lang', 'es');
  }

  if (langToggle) langToggle.style.display = 'none';
  applyLang();

  /* =============== 5. FAQ ACCORDION =============== */
  document.querySelectorAll('.faq-q').forEach(btn => {
    btn.addEventListener('click', () => {
      const isOpen = btn.getAttribute('aria-expanded') === 'true';
      // Close all
      document.querySelectorAll('.faq-q').forEach(b => {
        b.setAttribute('aria-expanded', 'false');
        b.nextElementSibling.classList.remove('open');
        b.nextElementSibling.setAttribute('aria-hidden', 'true');
      });
      // Toggle current
      if (!isOpen) {
        btn.setAttribute('aria-expanded', 'true');
        btn.nextElementSibling.classList.add('open');
        btn.nextElementSibling.setAttribute('aria-hidden', 'false');
      }
    });
  });

  /* =============== 5. VIDEO AUTOPLAY ON SCROLL =============== */
  const pendingPreviews = new WeakSet();
  const playMutedPreview = (video, prepare) => {
    video.muted = true;
    video.autoplay = true;
    prepare?.(video);
    if (!video.paused || pendingPreviews.has(video) || video.error) return;

    pendingPreviews.add(video);
    video.play()
      .catch(() => { /* Si el navegador bloquea el autoplay, el control manual sigue disponible. */ })
      .finally(() => pendingPreviews.delete(video));
  };

  const stopPreview = video => {
    video.autoplay = false;
    if (!video.paused) video.pause();
  };

  const autoplayVideos = document.querySelectorAll('video[data-autoplay]');
  const visibleFeatureVideos = new Set();

  if ('IntersectionObserver' in window && autoplayVideos.length) {
    const syncFeatureVideo = video => {
      if (visibleFeatureVideos.has(video) && !document.hidden) playMutedPreview(video);
      else stopPreview(video);
    };
    const videoObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const video = entry.target;
        if (entry.isIntersecting && entry.intersectionRatio >= .35) visibleFeatureVideos.add(video);
        else visibleFeatureVideos.delete(video);
        syncFeatureVideo(video);
      });
    }, { threshold: .35 });

    autoplayVideos.forEach(video => {
      videoObserver.observe(video);
      video.addEventListener('canplay', () => syncFeatureVideo(video));
    });
    document.addEventListener('visibilitychange', () => autoplayVideos.forEach(syncFeatureVideo));
  }

  // Click on placeholder to play video
  document.querySelectorAll('.video-placeholder').forEach(ph => {
    const video = ph.closest('.video-wrap')?.querySelector('video');
    if (!video) return;
    ph.setAttribute('role', 'button');
    ph.setAttribute('tabindex', '0');
    video.addEventListener('playing', () => video.classList.add('playing'));
    video.addEventListener('pause', () => video.classList.remove('playing'));
    const playPlaceholderVideo = () => {
      video.play().catch(() => showToast('No se pudo reproducir esta demostración.'));
    };
    ph.addEventListener('click', playPlaceholderVideo);
    ph.addEventListener('keydown', event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      playPlaceholderVideo();
    });
  });

  /* =============== 6. CONTACT FORM → WHATSAPP =============== */
  const contactForm = document.getElementById('contactForm');
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    if (!contactForm.checkValidity()) {
      contactForm.reportValidity();
      return;
    }

    const name       = document.getElementById('cf-name').value.trim();
    const restaurant = document.getElementById('cf-restaurant').value.trim();
    const phone      = document.getElementById('cf-phone').value.trim();
    const message    = document.getElementById('cf-msg').value.trim();

    let waMsg = `Hola, soy ${name} del restaurante *${restaurant}*.`;

    if (phone)   waMsg += ` Mi teléfono: ${phone}.`;
    if (message)  waMsg += `\n${message}`;
    waMsg += '\nQuiero información sobre FoodiAdmin.';
    waMsg += `\n\n${attributionNote}`;

    const waURL = `https://api.whatsapp.com/send/?phone=%2B51927106331&text=${encodeURIComponent(waMsg)}`;
    trackLead('contact_form');
    window.open(waURL, '_blank', 'noopener,noreferrer');

    showToast('✅ Abriendo WhatsApp para enviar tu solicitud.');

    contactForm.reset();
  });

  /* =============== 7. TOAST NOTIFICATION =============== */
  let toastTimeout;
  function showToast(msg) {
    let toast = document.querySelector('.toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.classList.add('toast');
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    clearTimeout(toastTimeout);
    // Trigger reflow to restart animation
    toast.classList.remove('show');
    void toast.offsetWidth;
    toast.classList.add('show');
    toastTimeout = setTimeout(() => toast.classList.remove('show'), 4000);
  }

  /* =============== 8. PARTICLE CANVAS (HERO) =============== */
  const canvas = document.getElementById('particles');
  if (canvas && !prefersReducedMotion.matches) {
    const ctx = canvas.getContext('2d');
    let particles = [];
    const count = window.innerWidth < 768 ? 30 : 60;

    function resizeCanvas() {
      const hero = canvas.parentElement;
      canvas.width  = hero.offsetWidth;
      canvas.height = hero.offsetHeight;
    }

    function createParticles() {
      particles = [];
      for (let i = 0; i < count; i++) {
        particles.push({
          x:  Math.random() * canvas.width,
          y:  Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.3,
          vy: (Math.random() - 0.5) * 0.3,
          r:  Math.random() * 2 + 0.5,
          a:  Math.random() * 0.3 + 0.05,
        });
      }
    }

    function drawParticles() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(212, 168, 70, ${p.a})`;
        ctx.fill();
      });

      // Draw connecting lines
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(212, 168, 70, ${0.04 * (1 - dist / 120)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(drawParticles);
    }

    resizeCanvas();
    createParticles();
    drawParticles();

    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        resizeCanvas();
        createParticles();
      }, 200);
    });
  }

  /* =============== 9. PRICING TOGGLE (MONTHLY / ANNUAL) =============== */
  const billingToggle = document.getElementById('billingToggle');
  if (billingToggle) {
    const pricingConfig = window.FOODI_PRICING_CONFIG;
    const pricingPeriods = pricingConfig?.periods;
    const locale = pricingConfig?.locale || 'es-PE';
    const percentFormatter = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 2 });

    const promotionTerms = (promotion, adjustment) => {
      const terms = [];
      if (adjustment !== 0 && (promotion.audience || promotion.durationMonths)) {
        const audience = promotion.audience ? ` para ${promotion.audience}` : '';
        const duration = promotion.durationMonths === 1 ? ' durante el primer mes'
          : promotion.durationMonths ? ` durante los primeros ${promotion.durationMonths} meses` : '';
        terms.push(`Precio promocional${audience}${duration}.`);
        if (promotion.durationMonths) terms.push(`Desde el mes ${promotion.durationMonths + 1} se aplica la tarifa regular.`);
      }
      if (promotion.validUntil) {
        terms.push(`Válido hasta ${promotion.validUntil === 'fin de mes' ? '' : 'el '}${promotion.validUntil}.`);
      }
      return terms.join(' ');
    };

    const updateCardPrice = (card, period) => {
      const periodConfig = pricingPeriods?.[period];
      const planConfig = periodConfig?.plans?.[card.dataset.plan];
      if (!periodConfig || !planConfig) return;

      const promotion = periodConfig.promotion || {};
      const basePrice = Number(planConfig.basePrice) || 0;
      const adjustmentPercent = Number(planConfig.adjustmentPercent) || 0;
      const adjustedPrice = promotion.enabled
        ? (planConfig.promotionalPrice ?? basePrice * (1 + adjustmentPercent / 100))
        : basePrice;
      const adjustment = basePrice ? (adjustedPrice - basePrice) / basePrice : 0;
      const decimals = periodConfig.priceDecimals ?? 0;
      const priceFormatter = new Intl.NumberFormat(locale, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
      });

      const currentPrice = card.querySelector(`[data-pricing-period="${period}"] [data-price-current]`);
      const basePriceElement = card.querySelector(`[data-pricing-period="${period}"] [data-price-base]`);
      const originalRow = card.querySelector(`.original-row[data-pricing-period="${period}"]`);
      const baseLabel = originalRow?.querySelector('[data-base-label]');
      const badge = card.querySelector(`.promotion-label[data-pricing-period="${period}"]`);
      const terms = card.querySelector(`.promotion-terms[data-pricing-period="${period}"]`);

      if (currentPrice) currentPrice.textContent = priceFormatter.format(adjustedPrice);
      if (basePriceElement) basePriceElement.textContent = priceFormatter.format(basePrice);

      if (originalRow) {
        originalRow.hidden = adjustment === 0;
        originalRow.classList.toggle('is-increase', adjustment > 0);
      }
      if (baseLabel) {
        const regularLabel = period === 'annual' ? 'Precio anual regular' : 'Precio regular';
        baseLabel.textContent = adjustment > 0 ? 'Precio base' : regularLabel;
      }

      if (badge) {
        badge.hidden = !promotion.enabled || adjustment === 0;
        const reason = badge.querySelector('[data-promotion-reason]');
        const percent = badge.querySelector('[data-promotion-percent]');
        if (reason) reason.textContent = promotion.reason || 'Promoción especial';
        if (percent) {
          const formattedPercent = percentFormatter.format(Math.abs(adjustment));
          percent.textContent = adjustment < 0
            ? `Ahorra ${formattedPercent}`
            : `+${formattedPercent} ajuste`;
        }
      }
      if (terms) {
        const termsText = promotionTerms(promotion, adjustment);
        terms.hidden = !promotion.enabled || !termsText;
        terms.textContent = termsText;
      }
    };

    const updatePricing = (period, announce = false) => {
      const isAnnual = period === 'annual';
      billingToggle.setAttribute('data-billing', period);

      billingToggle.querySelectorAll('[data-billing-option]').forEach(option => {
        const isActive = option.dataset.billingOption === period;
        option.classList.toggle('active', isActive);
        option.setAttribute('aria-pressed', String(isActive));
      });

      document.querySelectorAll('.price-card[data-plan]').forEach(card => {
        card.querySelectorAll('[data-pricing-period]').forEach(element => {
          element.hidden = element.dataset.pricingPeriod !== period;
        });
        card.classList.toggle('price-card--featured', Boolean(card.querySelector('.price-card__eyebrow:not([hidden])')));
        updateCardPrice(card, period);
      });

      if (!announce) return;
      const ariaLive = document.querySelector('[role="status"]') ||
        (() => {
          const el = document.createElement('div');
          el.setAttribute('role', 'status');
          el.setAttribute('aria-live', 'polite');
          el.setAttribute('class', 'sr-only');
          document.body.appendChild(el);
          return el;
        })();
      ariaLive.textContent = isAnnual
        ? 'Precios anuales activados'
        : 'Precios mensuales activados';
    };

    billingToggle.addEventListener('click', event => {
      const option = event.target.closest('[data-billing-option]');
      if (!option || option.dataset.billingOption === billingToggle.dataset.billing) return;
      updatePricing(option.dataset.billingOption, true);
    });

    updatePricing('monthly');
  }

  /* =============== 10. SMOOTH SCROLL FOR ANCHOR LINKS =============== */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: prefersReducedMotion.matches ? 'auto' : 'smooth' });
      }
    });
  });

  /* =============== 11. PHOTO CAROUSEL =============== */
  const watchCarouselMotion = (carousel, update) => {
    let pointerIsOver = false;
    const sync = () => update(!pointerIsOver && !document.hidden);
    const setPointerPause = paused => {
      if (pointerIsOver === paused) return;
      pointerIsOver = paused;
      sync();
    };

    const pauseOnHover = event => {
      if (event.pointerType === 'touch') return;
      setPointerPause(true);
    };
    carousel.addEventListener('pointerenter', pauseOnHover);
    carousel.addEventListener('pointermove', pauseOnHover);
    carousel.addEventListener('pointerleave', event => {
      if (event.pointerType !== 'touch') setPointerPause(false);
    });
    carousel.addEventListener('pointercancel', () => setPointerPause(false));
    carousel.addEventListener('pointerdown', event => {
      if (event.pointerType === 'touch') setPointerPause(false);
    });
    document.addEventListener('visibilitychange', sync);
    return sync;
  };

  const photoCarousel = document.querySelector('[data-photo-carousel]');

  if (photoCarousel) {
    const viewport = photoCarousel.querySelector('[data-photo-viewport]');
    const track = photoCarousel.querySelector('.photo-marquee__track');
    const originalGroup = photoCarousel.querySelector('.photo-marquee__group');
    const cards = [...photoCarousel.querySelectorAll('.photo-card')];
    const previousButton = photoCarousel.querySelector('[data-photo-prev]');
    const nextButton = photoCarousel.querySelector('[data-photo-next]');
    const autoSpeed = 52;
    let autoAdvance = false;
    let loopDistance = 0;
    let position = 0;
    let lastFrameTime = 0;
    let manualAnimation = null;
    let animationFrame = null;

    cards.forEach(card => {
      const image = card.querySelector('img');
      card.style.setProperty('--photo-image', `url("${image.getAttribute('src')}")`);
    });

    const status = document.createElement('p');
    status.className = 'sr-only';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    status.setAttribute('aria-atomic', 'true');
    photoCarousel.appendChild(status);

    const normalizePosition = value => {
      if (!loopDistance) return 0;
      return ((value % loopDistance) + loopDistance) % loopDistance;
    };

    const drawPhotoCarousel = () => {
      track.style.transform = `translate3d(${-normalizePosition(position)}px, 0, 0)`;
    };

    const updateCarouselMetrics = () => {
      const previousDistance = loopDistance;
      const previousPosition = previousDistance > 0
        ? ((position % previousDistance) + previousDistance) % previousDistance
        : 0;
      const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
      loopDistance = originalGroup.getBoundingClientRect().width + gap;

      if (previousDistance > 0 && loopDistance > 0) {
        position = (previousPosition / previousDistance) * loopDistance;
      }

      // Completa la cinta incluso cuando el viewport es más ancho que el grupo original.
      const totalGroups = loopDistance > 0 ? Math.ceil(viewport.clientWidth / loopDistance) + 1 : 1;
      while (track.childElementCount > totalGroups) track.lastElementChild.remove();
      while (track.childElementCount < totalGroups) {
        const clone = originalGroup.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        clone.querySelectorAll('img').forEach(image => { image.alt = ''; });
        track.appendChild(clone);
      }
      drawPhotoCarousel();
    };

    const announceCard = index => {
      const card = cards[index];
      const caption = card.querySelector('figcaption')?.textContent.trim() || '';
      const cardPosition = `Imagen ${index + 1} de ${cards.length}`;
      status.textContent = caption ? `${cardPosition}: ${caption}` : cardPosition;
    };

    const movePhotoCarousel = direction => {
      if (!cards.length) return;
      if (!loopDistance) updateCarouselMetrics();

      const gap = Number.parseFloat(getComputedStyle(originalGroup).columnGap) || 0;
      const cardStep = cards[0].getBoundingClientRect().width + gap;
      const currentIndex = Math.round(normalizePosition(position) / cardStep) % cards.length;
      const targetIndex = (currentIndex + direction + cards.length) % cards.length;

      manualAnimation = {
        start: position,
        end: position + (direction * cardStep),
        startedAt: performance.now(),
        duration: prefersReducedMotion.matches ? 1 : 480
      };
      if (!animationFrame) animationFrame = window.requestAnimationFrame(animatePhotoCarousel);
      announceCard(targetIndex);
    };

    const animatePhotoCarousel = timestamp => {
      animationFrame = null;
      if (!lastFrameTime) lastFrameTime = timestamp;
      const elapsed = Math.min(timestamp - lastFrameTime, 64);
      lastFrameTime = timestamp;

      if (manualAnimation) {
        const progress = Math.min((timestamp - manualAnimation.startedAt) / manualAnimation.duration, 1);
        const easedProgress = 1 - Math.pow(1 - progress, 3);
        position = manualAnimation.start + ((manualAnimation.end - manualAnimation.start) * easedProgress);

        if (progress >= 1) {
          position = normalizePosition(manualAnimation.end);
          manualAnimation = null;
        }
      } else if (autoAdvance) {
        position = normalizePosition(position + ((autoSpeed * elapsed) / 1000));
      }

      drawPhotoCarousel();
      if (autoAdvance || manualAnimation) animationFrame = requestAnimationFrame(animatePhotoCarousel);
      else lastFrameTime = 0;
    };

    const updatePhotoControlsLanguage = () => {
      photoCarousel.setAttribute('aria-label', 'Galería de FoodiAdmin');
      photoCarousel.setAttribute('aria-roledescription', 'carrusel');

      cards.forEach((card, index) => {
        card.setAttribute('aria-label', `${index + 1} de ${cards.length}`);
      });

      previousButton.setAttribute('aria-label', 'Ver imagen anterior');
      nextButton.setAttribute('aria-label', 'Ver imagen siguiente');
    };

    previousButton.addEventListener('click', () => movePhotoCarousel(-1));
    nextButton.addEventListener('click', () => movePhotoCarousel(1));
    viewport.addEventListener('keydown', event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      movePhotoCarousel(event.key === 'ArrowLeft' ? -1 : 1);
    });

    const syncPhotoMotion = watchCarouselMotion(photoCarousel, canRun => {
      autoAdvance = canRun;
      if (autoAdvance && !animationFrame) animationFrame = requestAnimationFrame(animatePhotoCarousel);
    });

    if ('ResizeObserver' in window) {
      const photoCarouselResizeObserver = new ResizeObserver(updateCarouselMetrics);
      photoCarouselResizeObserver.observe(originalGroup);
      photoCarouselResizeObserver.observe(viewport);
    } else {
      window.addEventListener('resize', updateCarouselMetrics, { passive: true });
    }

    updateCarouselMetrics();
    syncPhotoMotion();
  }

  /* =============== 12. SHORT VIDEO CAROUSEL =============== */
  const videoCarousel = document.querySelector('[data-video-carousel]');

  if (videoCarousel) {
    const viewport = videoCarousel.querySelector('[data-video-viewport]');
    const track = videoCarousel.querySelector('.short-video-carousel__track');
    const cards = [...videoCarousel.querySelectorAll('[data-video-card]')];
    const videos = cards.map(card => card.querySelector('video'));
    const previousButton = videoCarousel.querySelector('[data-video-prev]');
    const nextButton = videoCarousel.querySelector('[data-video-next]');
    const videoDialog = document.querySelector('[data-video-dialog]');
    const dialogPlayer = videoDialog?.querySelector('[data-video-dialog-player]');
    const dialogTitle = videoDialog?.querySelector('[data-video-dialog-title]');
    const dialogCloseButton = videoDialog?.querySelector('[data-video-dialog-close]');
    const observeVisibility = 'IntersectionObserver' in window;
    const visibleVideos = new Set();
    const manuallyPaused = new WeakSet();
    let manualVideo = null;
    let selectedVideo = null;
    let autoAdvance = false;
    let programmaticScroll = false;
    let automaticScroll = false;
    let scrollSettleTimer;

    const loadVideo = (video) => {
      if (video.dataset.sourceLoaded === 'true') return;

      video.querySelectorAll('source[data-src]').forEach(source => {
        source.src = source.dataset.src;
      });
      video.dataset.sourceLoaded = 'true';
      video.load();
    };

    const updateVideoState = (video, isPlaying) => {
      const card = video.closest('[data-video-card]');
      const toggle = card.querySelector('[data-video-toggle]');
      const title = card.querySelector('h3')?.textContent.trim() || 'video';
      const action = isPlaying ? 'Pausar' : 'Reproducir';

      card.classList.toggle('is-playing', isPlaying);
      toggle.setAttribute('aria-pressed', String(isPlaying));
      toggle.setAttribute('aria-label', `${action}: ${title}`);
    };

    const updateOpenLabel = card => {
      const openButton = card.querySelector('[data-video-open]');
      const title = card.querySelector('h3')?.textContent.trim() || 'video';
      const action = 'Abrir con controles completos';

      openButton.setAttribute('aria-label', `${action}: ${title}`);
      openButton.title = 'Ver video completo';
    };

    const syncVideoPlayback = () => {
      if (manualVideo && observeVisibility && !visibleVideos.has(manualVideo)) manualVideo = null;

      // El primer video suficientemente visible tiene prioridad, salvo elección manual.
      const primaryVideo = manualVideo || [...track.querySelectorAll('video')].find(video => visibleVideos.has(video));
      const pipVideo = document.pictureInPictureElement;
      selectedVideo = primaryVideo && !document.hidden && !videoDialog?.open && !pipVideo
        && !manuallyPaused.has(primaryVideo) ? primaryVideo : null;

      videos.forEach(video => {
        if (video !== selectedVideo && video !== pipVideo) stopPreview(video);
      });
      if (selectedVideo) playMutedPreview(selectedVideo, loadVideo);
    };

    const resetDialogPlayer = () => {
      if (!dialogPlayer) return;
      dialogPlayer.pause();
      dialogPlayer.removeAttribute('src');
      dialogPlayer.removeAttribute('poster');
      dialogPlayer.load();
      syncVideoPlayback();
    };

    const closeVideoDialog = () => {
      if (!videoDialog) return;
      if (typeof videoDialog.close === 'function' && videoDialog.open) {
        videoDialog.close();
      } else {
        videoDialog.removeAttribute('open');
        resetDialogPlayer();
      }
    };

    const openVideoDialog = card => {
      if (!videoDialog || !dialogPlayer || !dialogTitle) return;

      const cardVideo = card.querySelector('video');
      const source = cardVideo.querySelector('source[data-src]');
      const sourceUrl = source?.dataset.src;
      if (!sourceUrl) return;

      dialogTitle.textContent = card.querySelector('h3')?.textContent.trim() || 'Demostración';
      if (cardVideo.poster) dialogPlayer.poster = cardVideo.poster;
      dialogPlayer.src = sourceUrl;
      dialogPlayer.muted = false;
      dialogPlayer.volume = 1;

      if (typeof videoDialog.showModal === 'function') videoDialog.showModal();
      else videoDialog.setAttribute('open', '');
      syncVideoPlayback();

      dialogPlayer.play().catch(() => {
        // Native controls remain available if autoplay is rejected.
      });
    };

    cards.forEach(card => {
      const video = card.querySelector('video');
      const toggle = card.querySelector('[data-video-toggle]');
      const openButton = card.querySelector('[data-video-open]');

      toggle.addEventListener('click', () => {
        if (observeVisibility && !visibleVideos.has(video)) return;
        manualVideo = video;
        if (video.paused) {
          manuallyPaused.delete(video);
        } else {
          manuallyPaused.add(video);
        }
        syncVideoPlayback();
      });
      openButton.addEventListener('click', event => {
        event.stopPropagation();
        openVideoDialog(card);
      });
      video.addEventListener('playing', () => updateVideoState(video, true));
      video.addEventListener('pause', () => updateVideoState(video, false));
      video.addEventListener('canplay', () => {
        if (selectedVideo === video) syncVideoPlayback();
      });
      video.addEventListener('enterpictureinpicture', syncVideoPlayback);
      video.addEventListener('leavepictureinpicture', syncVideoPlayback);
      updateVideoState(video, false);
      updateOpenLabel(card);
    });

    dialogCloseButton?.addEventListener('click', closeVideoDialog);
    videoDialog?.addEventListener('close', resetDialogPlayer);
    videoDialog?.addEventListener('click', event => {
      if (event.target === videoDialog) closeVideoDialog();
    });

    if (observeVisibility) {
      // El viewport de la página y el recorte horizontal del carrusel cuentan para la visibilidad.
      const videoVisibilityObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          const video = entry.target;
          if (entry.isIntersecting && entry.intersectionRatio >= .5) visibleVideos.add(video);
          else visibleVideos.delete(video);
        });
        syncVideoPlayback();
      }, { threshold: .5 });
      videos.forEach(video => videoVisibilityObserver.observe(video));
    }

    const getSnapPoints = orderedCards => {
      const maximumScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
      const firstOffset = orderedCards[0]?.offsetLeft || 0;
      return orderedCards.map(card => card.offsetLeft - firstOffset)
        .filter(point => point <= maximumScroll + 1);
    };

    const getNearestSnapIndex = points => points.reduce((nearestIndex, point, index) => (
      Math.abs(point - viewport.scrollLeft) < Math.abs(points[nearestIndex] - viewport.scrollLeft)
        ? index
        : nearestIndex
    ), 0);

    const finishCarouselMovement = () => {
      window.clearTimeout(scrollSettleTimer);
      programmaticScroll = false;
      automaticScroll = false;
      syncVideoPlayback();
    };

    const queueMovementFinish = () => {
      window.clearTimeout(scrollSettleTimer);
      scrollSettleTimer = window.setTimeout(finishCarouselMovement, 650);
    };

    const moveCarousel = (direction, { automatic = false } = {}) => {
      if (programmaticScroll) return;

      let orderedCards = [...track.children];
      let snapPoints = getSnapPoints(orderedCards);
      if (snapPoints.length < 2) return;

      const currentIndex = getNearestSnapIndex(snapPoints);
      let targetIndex = currentIndex + direction;

      if (targetIndex < 0 || targetIndex >= snapPoints.length) {
        // Reubicar una tarjeta fuera de la vista mantiene el orden circular sin clonar videos ni controles.
        const currentCard = orderedCards[currentIndex];
        if (direction > 0) track.append(orderedCards[0]);
        else track.prepend(orderedCards.at(-1));
        orderedCards = [...track.children];
        snapPoints = getSnapPoints(orderedCards);
        const anchorIndex = orderedCards.indexOf(currentCard);
        viewport.scrollTo({ left: snapPoints[anchorIndex], behavior: 'instant' });
        targetIndex = anchorIndex + direction;
      }

      programmaticScroll = true;
      automaticScroll = automatic;
      viewport.scrollTo({
        left: snapPoints[targetIndex],
        behavior: prefersReducedMotion.matches ? 'instant' : 'smooth'
      });
      queueMovementFinish();
    };

    previousButton.addEventListener('click', () => moveCarousel(-1));
    nextButton.addEventListener('click', () => moveCarousel(1));
    viewport.addEventListener('keydown', event => {
      if (event.target !== viewport || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
      event.preventDefault();
      moveCarousel(event.key === 'ArrowLeft' ? -1 : 1);
    });
    watchCarouselMotion(videoCarousel, canRun => {
      autoAdvance = canRun;
      if (!canRun && automaticScroll) {
        const snapPoints = getSnapPoints([...track.children]);
        const left = snapPoints[getNearestSnapIndex(snapPoints)] ?? viewport.scrollLeft;
        viewport.scrollTo({ left, behavior: 'instant' });
        finishCarouselMovement();
      }
    })();
    viewport.addEventListener('scroll', queueMovementFinish, { passive: true });
    if ('onscrollend' in window) viewport.addEventListener('scrollend', finishCarouselMovement);

    window.setInterval(() => {
      if (autoAdvance && !videoDialog?.hasAttribute('open')) moveCarousel(1, { automatic: true });
    }, 4200);

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) dialogPlayer?.pause();
      syncVideoPlayback();
    });
  }

  /* =============== 13. CLIENTES – CINTA INFINITA CON ARRASTRE =============== */
  document.querySelectorAll('[data-clients-carousel]').forEach(carousel => {
    const viewport = carousel.querySelector('.clients-viewport');
    const track = carousel.querySelector('[data-clients-track]');
    const group = carousel.querySelector('[data-clients-group]');
    if (!viewport || !track || !group) return;

    const logos = group.querySelectorAll('.client-logo');
    if (!logos.length) {
      const section = carousel.closest('.clients');
      if (section) section.hidden = true;
      return;
    }

    const watchLogo = image => {
      const tile = image.closest('.client-logo');
      if (!tile) return;
      const updateLogoState = () => {
        tile.classList.toggle('is-missing', image.complete && image.naturalWidth === 0);
      };
      image.addEventListener('load', updateLogoState);
      image.addEventListener('error', () => tile.classList.add('is-missing'));
      updateLogoState();
    };
    const prepareLogos = (items, isClone = false) => {
      items.querySelectorAll('img').forEach(image => {
        image.draggable = false;
        if (isClone) image.alt = '';
        watchLogo(image);
      });
    };
    prepareLogos(group);

    let clones = [];
    let rafId = null;
    let lastTs = 0;
    let unitWidth = 0;
    let position = 0;
    let dragPointer = null;
    let dragStartX = 0;
    let dragStartScroll = 0;

    const clearClones = () => {
      clones.forEach(node => node.remove());
      clones = [];
    };

    const stopAuto = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
      lastTs = 0;
    };

    const setPosition = value => {
      position = unitWidth ? ((value % unitWidth) + unitWidth) % unitWidth : 0;
      viewport.scrollLeft = position;
    };

    const autoStep = ts => {
      const delta = lastTs ? Math.min(ts - lastTs, 50) : 0;
      lastTs = ts;
      setPosition(position + (60 * delta) / 1000);
      rafId = requestAnimationFrame(autoStep);
    };

    const syncLogoMotion = watchCarouselMotion(carousel, canRun => {
      if (!canRun || !unitWidth || dragPointer !== null) stopAuto();
      else if (!rafId) rafId = requestAnimationFrame(autoStep);
    });

    const layout = () => {
      stopAuto();
      clearClones();
      carousel.classList.add('is-marquee');

      const previousWidth = unitWidth;
      unitWidth = group.getBoundingClientRect().width;
      if (!unitWidth) return;
      const copies = Math.ceil(viewport.clientWidth / unitWidth) + 1;
      for (let index = 0; index < copies; index += 1) {
        const clone = group.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        clone.removeAttribute('aria-label');
        prepareLogos(clone, true);
        track.appendChild(clone);
        clones.push(clone);
      }
      setPosition(previousWidth ? (position / previousWidth) * unitWidth : 0);
      syncLogoMotion();
    };

    viewport.addEventListener('pointerdown', event => {
      if (!unitWidth || !event.isPrimary || event.button !== 0) return;
      dragPointer = event.pointerId;
      dragStartX = event.clientX;
      dragStartScroll = position;
      viewport.classList.add('is-dragging');
      viewport.setPointerCapture(event.pointerId);
      syncLogoMotion();
    });

    viewport.addEventListener('pointermove', event => {
      if (event.pointerId !== dragPointer) return;
      setPosition(dragStartScroll + dragStartX - event.clientX);
    });

    viewport.addEventListener('lostpointercapture', event => {
      if (event.pointerId !== dragPointer) return;
      dragPointer = null;
      viewport.classList.remove('is-dragging');
      syncLogoMotion();
    });

    viewport.addEventListener('keydown', event => {
      if (!unitWidth || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
      event.preventDefault();
      const step = unitWidth / logos.length;
      setPosition(position + (event.key === 'ArrowLeft' ? -step : step));
    });

    let resizeTimer = null;
    const scheduleLayout = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(layout, 120);
    };

    layout();
    window.addEventListener('resize', scheduleLayout, { passive: true });
    if ('ResizeObserver' in window) {
      new ResizeObserver(scheduleLayout).observe(viewport);
    }
  });

});
