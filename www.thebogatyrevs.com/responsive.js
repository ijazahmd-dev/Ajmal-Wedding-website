(function () {
  var lenisInstance = null;

  function initLenis() {
    if (lenisInstance || typeof window.Lenis !== 'function') return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    lenisInstance = new window.Lenis({
      autoRaf: true,
      duration: 1.15,
      easing: function (t) {
        return Math.min(1, 1.001 - Math.pow(2, -10 * t));
      },
      smoothWheel: true,
      anchors: true,
    });

    window.__lenis = lenisInstance;
  }

  var IS_MIRROR_PATH = /^\/www\.thebogatyrevs\.com(\/|$)/.test(window.location.pathname);

  var CLEAN_URL_MAP = {
    'home-1.html': '/',
    'index.html': '/',
    'details.html': '/details',
    'travel-stay.html': '/venue',
    'wedding-party.html': '/wedding-party',
    'schedule-1.html': '/schedule',
    'rsvp.html': '/rsvp',
  };

  function resolvePageUrl(file) {
    if (IS_MIRROR_PATH) return file;
    return CLEAN_URL_MAP[file] || file;
  }

  function initCleanUrls() {
    if (IS_MIRROR_PATH) return;
    var links = document.querySelectorAll('a[href]');
    links.forEach(function (a) {
      var raw = a.getAttribute('href');
      if (!raw) return;
      var parts = raw.split('#');
      var pathOnly = parts[0].split('?')[0];
      if (CLEAN_URL_MAP[pathOnly]) {
        var next = CLEAN_URL_MAP[pathOnly];
        if (parts[1]) next += '#' + parts[1];
        a.setAttribute('href', next);
      }
    });
  }

  var NAV_ITEMS = [
    { label: 'HOME', href: resolvePageUrl('home-1.html'), external: false },
    { label: 'DETAILS', href: resolvePageUrl('details.html'), external: false },
    { label: 'TRAVEL & STAY', href: resolvePageUrl('travel-stay.html'), external: false },
    { label: 'WEDDING PARTY', href: resolvePageUrl('wedding-party.html'), external: false },
    {
      label: 'WEDDING INVITATION',
      href: 'https://inquisitive-jalebi-f63813.netlify.app/?g=Ajmal&b=Thasni&v=Galaxy+auditorium&a=Randathani%2CKottakkal&d=2026-12-31&t=10%3A00am+To+3%3A00pm&hj=Rajab+21+1448&p=7558882225&m=https%3A%2F%2Fshare.google%2FMjLjLdrDYw6ApZWeu&q=In+the+name+of+Allah%2C+the+Most+Gracious%2C+the+Most+Merciful&th=burgundy&pt=floral&fs=romantic',
      external: true,
    },
    { label: 'SCHEDULE', href: resolvePageUrl('schedule-1.html'), external: false },
  ];

  var LOGO_SRC = 'assets/monogram-black.png';

  function buildMobileNav() {
    if (document.body.dataset.page === 'index') return;
    if (document.querySelector('.mobile-top-bar')) return;

    var bar = document.createElement('div');
    bar.className = 'mobile-top-bar';
    bar.innerHTML =
      '<a class="mobile-top-bar__logo" href="' + resolvePageUrl('home-1.html') + '" aria-label="Home">' +
      '<img src="' + LOGO_SRC + '" alt="A&amp;T" />' +
      '</a>' +
      '<button type="button" class="mobile-top-bar__toggle" aria-label="Open navigation menu" aria-expanded="false">' +
      '<span class="mobile-top-bar__bar"></span>' +
      '<span class="mobile-top-bar__bar"></span>' +
      '<span class="mobile-top-bar__bar"></span>' +
      '</button>';

    var overlay = document.createElement('div');
    overlay.className = 'mobile-menu-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Menu');
    overlay.setAttribute('data-lenis-prevent', '');

    var linksHtml = NAV_ITEMS.map(function (item) {
      var attrs = item.external ? ' target="_blank" rel="noreferrer noopener"' : '';
      var safeHref = item.href.replace(/&/g, '&amp;');
      return '<a href="' + safeHref + '"' + attrs + '>' + item.label + '</a>';
    }).join('');

    overlay.innerHTML =
      '<div class="mobile-menu-card" data-lenis-prevent>' +
      '<button type="button" class="mobile-menu-close" aria-label="Back to site">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square">' +
      '<line x1="4" y1="4" x2="20" y2="20"></line>' +
      '<line x1="20" y1="4" x2="4" y2="20"></line>' +
      '</svg>' +
      '</button>' +
      '<nav class="mobile-menu-links">' +
      linksHtml +
      '</nav>' +
      '</div>';

    var siteContainer = document.getElementById('SITE_CONTAINER') || document.body;
    siteContainer.insertBefore(bar, siteContainer.firstChild);
    document.body.appendChild(overlay);

    var toggleBtn = bar.querySelector('.mobile-top-bar__toggle');
    var closeBtn = overlay.querySelector('.mobile-menu-close');

    function openMenu() {
      overlay.classList.add('is-open');
      toggleBtn.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
      if (lenisInstance) lenisInstance.stop();
    }

    function closeMenu() {
      overlay.classList.remove('is-open');
      toggleBtn.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
      if (lenisInstance) lenisInstance.start();
    }

    toggleBtn.addEventListener('click', openMenu);
    closeBtn.addEventListener('click', closeMenu);
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) closeMenu();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && overlay.classList.contains('is-open')) {
        closeMenu();
      }
    });
  }

  var HEADER_SECTION_IDS = {
    'comp-mh9u1zyu': true,
    'comp-mh9wn4qd': true,
    'comp-mh9w1mal': true,
    'comp-mgvoypdr': true,
  };

  function collectRevealTargets() {
    var targets = [];
    var seen = new Set();
    var sections = document.querySelectorAll('#PAGES_CONTAINER section');

    sections.forEach(function (section) {
      if (HEADER_SECTION_IDS[section.id]) return;

      var candidates = section.querySelectorAll(
        '.wixui-image, .wixui-rich-text, #comp-mh113elz, #comp-mgvn7jvc'
      );

      candidates.forEach(function (el) {
        if (seen.has(el)) return;

        var ancestor = el.parentElement;
        while (ancestor && ancestor !== section) {
          if (seen.has(ancestor)) return;
          ancestor = ancestor.parentElement;
        }

        if (window.getComputedStyle(el).display === 'none') return;
        seen.add(el);
        targets.push(el);
      });
    });

    var footerMedia = document.querySelector('#SITE_FOOTER #comp-mgtwyxyx');
    if (
      footerMedia &&
      !seen.has(footerMedia) &&
      window.getComputedStyle(footerMedia).display !== 'none'
    ) {
      seen.add(footerMedia);
      targets.push(footerMedia);
    }

    return targets;
  }

  function initScrollReveal() {
    if (document.body.dataset.page === 'index') return;
    if (document.body.dataset.page === 'home-1') return;
    if (typeof window.IntersectionObserver !== 'function') return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    var targets = collectRevealTargets();
    if (!targets.length) return;

    var vh = window.innerHeight || document.documentElement.clientHeight || 800;
    var foldThreshold = vh * 0.82;
    var pending = [];

    targets.forEach(function (el) {
      // Neutralize Wix's built-in page-load fade keyframes so scroll reveals stay in control
      if (el.id) {
        el.dataset.motionEnter = 'done';
      }

      var rect = el.getBoundingClientRect();
      // Leave elements already comfortably inside or above the current viewport visible cleanly
      if (rect.top < foldThreshold) {
        return;
      }

      el.classList.add('sr-reveal');
      pending.push(el);
    });

    if (!pending.length) return;

    var observer = new window.IntersectionObserver(
      function (entries, obs) {
        var entering = entries.filter(function (entry) {
          return entry.isIntersecting;
        });
        if (!entering.length) return;

        // Sort visually top-to-bottom, then left-to-right for natural staggered cascades
        entering.sort(function (a, b) {
          var rowDiff =
            Math.round(a.boundingClientRect.top / 24) -
            Math.round(b.boundingClientRect.top / 24);
          if (rowDiff !== 0) return rowDiff;
          return a.boundingClientRect.left - b.boundingClientRect.left;
        });

        entering.forEach(function (entry, idx) {
          var target = entry.target;
          var delay = Math.min(idx * 90, 360);
          target.style.setProperty('--sr-delay', delay + 'ms');

          window.requestAnimationFrame(function () {
            target.classList.add('is-visible');
          });

          target.addEventListener('transitionend', function onTransitionEnd(e) {
            if (e.propertyName === 'opacity' || e.propertyName === 'translate') {
              target.classList.add('is-done');
              target.removeEventListener('transitionend', onTransitionEnd);
            }
          });

          window.setTimeout(function () {
            target.classList.add('is-done');
          }, 1150 + delay);

          obs.unobserve(target);
        });
      },
      {
        root: null,
        rootMargin: '0px 0px -4% 0px',
        threshold: 0.02,
      }
    );

    pending.forEach(function (el) {
      observer.observe(el);
    });
  }

  function initNavbarScrollBehavior() {
    if (document.body.dataset.page === 'index') return;

    var selectors = [
      '#SITE_HEADER',
      '.mobile-top-bar',
      '#comp-mh9u1zyu',
      '#comp-mh9wn4qd',
      '#comp-mh9w1mal',
      '#comp-mgvoypdr',
    ];
    var navElements = [];
    selectors.forEach(function (sel) {
      var el = document.querySelector(sel);
      if (el) navElements.push(el);
    });
    if (!navElements.length) return;

    var HIDE_THRESHOLD = 16;
    var SHOW_THRESHOLD = 8;
    var isHidden = null;
    var ticking = false;

    function getScrollTop(eventScroll) {
      if (typeof eventScroll === 'number' && !isNaN(eventScroll)) {
        return Math.max(0, eventScroll);
      }
      return Math.max(
        0,
        window.scrollY ||
          window.pageYOffset ||
          document.documentElement.scrollTop ||
          0
      );
    }

    function applyState(scrollTop) {
      if (
        document.body.dataset.envState &&
        document.body.dataset.envState !== 'open'
      ) {
        return;
      }

      var menuOpen = Boolean(document.querySelector('.mobile-menu-overlay.is-open'));
      var nextHidden;

      if (menuOpen) {
        nextHidden = false;
      } else if (isHidden === null) {
        nextHidden = scrollTop > HIDE_THRESHOLD;
      } else if (!isHidden && scrollTop > HIDE_THRESHOLD) {
        nextHidden = true;
      } else if (isHidden && scrollTop <= SHOW_THRESHOLD) {
        nextHidden = false;
      } else {
        return;
      }

      if (nextHidden === isHidden) return;
      isHidden = nextHidden;

      navElements.forEach(function (el) {
        el.classList.toggle('is-nav-hidden', isHidden);
      });
    }

    function scheduleUpdate(eventScroll) {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        ticking = false;
        applyState(getScrollTop(eventScroll));
      });
    }

    // Set initial visibility synchronously so mid-page reloads never flash
    applyState(getScrollTop());

    if (lenisInstance && typeof lenisInstance.on === 'function') {
      lenisInstance.on('scroll', function (e) {
        scheduleUpdate(e && typeof e.scroll === 'number' ? e.scroll : undefined);
      });
    }

    window.addEventListener(
      'scroll',
      function () {
        scheduleUpdate();
      },
      { passive: true }
    );
  }

  function initInteractiveEnvelope() {
    if (document.body.dataset.page !== 'home-1') return;
    var envelope = document.getElementById('comp-mgtyhj99');
    if (!envelope || envelope.dataset.envReady === '1') return;
    envelope.dataset.envReady = '1';

    var CARD_ORDER = [
      'comp-mgtyqczw', // Couple photo card
      'comp-mgtzh08p', // Date & Venue card
      'comp-mgu01y2i', // Left-upper floral
      'comp-mgu02vjz', // Right-mid floral
      'comp-mgtzlj5s', // Details circle
      'comp-mgu050mr', // Left-mid floral
      'comp-mgtzomeb', // Read Our Wedding Invitation card
      'comp-mhr84a05', // View the Schedule arch
      'comp-mgtzudly', // Wedding Party tilted note
      'comp-mgu06nhp', // Lower-right tilted floral
      'comp-mgtzwmwz', // The Wedding Venue plaque
    ];

    var cards = [];
    var OPEN_STEP_MS = 75;
    var CLOSE_STEP_MS = 60;
    var OPEN_CARDS_START_MS = 820;
    var OPEN_TOTAL_MS = 2520;
    var CLOSE_FLAP_START_MS = 1320;
    var CLOSE_TOTAL_MS = 2820;

    CARD_ORDER.forEach(function (id, idx) {
      var el = document.getElementById(id);
      if (!el) return;
      el.dataset.motionEnter = 'done';
      el.setAttribute('data-env-card', String(idx));
      el.style.setProperty('--env-open-delay', idx * OPEN_STEP_MS + 'ms');
      el.style.setProperty(
        '--env-close-delay',
        (CARD_ORDER.length - 1 - idx) * CLOSE_STEP_MS + 'ms'
      );
      cards.push(el);
    });

    envelope.dataset.motionEnter = 'done';
    var footerMedia = document.getElementById('comp-mgtwyxyx');
    if (footerMedia) footerMedia.dataset.motionEnter = 'done';

    var CLOSED_TITLE_SRC = 'assets/landing-title.png?v=4';
    var CLOSED_CTA_SRC =
      '../static.wixstatic.com/media/98b592_70022aad340f465c9c04fd81277e8635_mv2.png/v1/crop/x_0%2cy_521%2cw_3000%2ch_645/fill/w_600%2ch_129%2cal_c%2cq_85%2cusm_0.66_1.00_0.01%2cenc_avif%2cquality_auto/Untitled%20design_edited.png';

    // Preload envelope + title/CTA + every card image eagerly so transitions never hitch or pop in
    var preloadUrls = [
      'assets/closed-envelope.png',
      'assets/open-envelope.png?v=5',
      'assets/footer-banner.png',
      CLOSED_TITLE_SRC,
      CLOSED_CTA_SRC,
    ];
    cards.forEach(function (el) {
      var img = el.querySelector('img');
      if (!img) return;
      img.setAttribute('loading', 'eager');
      img.setAttribute('decoding', 'sync');
      var src = img.currentSrc || img.getAttribute('src');
      if (src) preloadUrls.push(src);
    });

    var preloadDone = {};
    preloadUrls.forEach(function (url) {
      if (!url || preloadDone[url]) return;
      preloadDone[url] = true;
      var pre = new Image();
      pre.src = url;
    });

    // Replace static envelope image with two-sided 3D hinged envelope assembly
    var innerSlot = envelope.querySelector('[data-testid="linkElement"]') || envelope;
    innerSlot.innerHTML =
      '<div class="env-rig" aria-hidden="true">' +
        '<div class="env-body">' +
          '<div class="env-closed-title">' +
            '<img class="env-closed-title-img" src="' + CLOSED_TITLE_SRC + '" alt="" decoding="sync" />' +
          '</div>' +
          '<div class="env-closed-pocket">' +
            '<img class="env-closed-pocket-img" src="assets/closed-envelope.png" alt="" decoding="sync" />' +
          '</div>' +
          '<div class="env-pocket-window">' +
            '<img class="env-pocket-open-img" src="assets/open-envelope.png?v=5" alt="" decoding="sync" />' +
          '</div>' +
          '<div class="env-flap-3d">' +
            '<div class="env-flap-face env-flap-front">' +
              '<img class="env-flap-front-img" src="assets/closed-envelope.png" alt="" decoding="sync" />' +
              '<span class="env-flap-tip-patch"></span>' +
            '</div>' +
            '<div class="env-flap-face env-flap-back">' +
              '<img class="env-flap-back-img" src="assets/open-envelope.png?v=5" alt="" decoding="sync" />' +
            '</div>' +
          '</div>' +
          '<div class="env-seal-glow"></div>' +
          '<div class="env-seal-pin">' +
            '<img class="env-seal-pin-img" src="assets/closed-envelope.png" alt="" decoding="sync" />' +
          '</div>' +
          '<div class="env-closed-cta">' +
            '<img class="env-closed-cta-img" src="' + CLOSED_CTA_SRC + '" alt="" decoding="sync" />' +
          '</div>' +
        '</div>' +
      '</div>';

    // Accessible toggle semantics
    envelope.setAttribute('role', 'button');
    envelope.setAttribute('tabindex', '0');
    envelope.setAttribute('aria-expanded', 'false');
    envelope.setAttribute('aria-label', 'Open wedding invitation envelope');

    var isBusy = false;
    var state = 'closed';
    var timers = [];
    var resizeTimer = null;

    var reducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function clearTimers() {
      while (timers.length) {
        window.clearTimeout(timers.pop());
      }
    }

    function schedule(fn, ms) {
      var id = window.setTimeout(fn, ms);
      timers.push(id);
    }

    function getScrollTop() {
      return Math.max(
        0,
        window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0
      );
    }

    // Measure pocket origin -> each card's resting center once (zero layout thrash during animation)
    function measureOffsets() {
      var prevState = document.body.dataset.envState;
      var prevPhase = document.body.dataset.envPhase;
      var envSection = document.getElementById('comp-mgtyd42f');
      var prevSecTransition = envSection ? envSection.style.transition : '';
      var prevSecTransform = envSection ? envSection.style.transform : '';

      if (envSection) {
        envSection.style.transition = 'none';
        envSection.style.transform = 'none';
      }

      var saved = cards.map(function (el) {
        var t = el.style.translate;
        var s = el.style.scale;
        el.style.translate = '0px 0px';
        el.style.scale = '1';
        return { t: t, s: s };
      });

      var envRect = envelope.getBoundingClientRect();
      var originX = envRect.left + envRect.width * 0.5;
      // Vertical center of .env-body (top 36.86% + half of height 62.18% = 67.95%)
      var originY = envRect.top + envRect.height * 0.6795;

      cards.forEach(function (el) {
        var rect = el.getBoundingClientRect();
        var cx = rect.left + rect.width * 0.5;
        var cy = rect.top + rect.height * 0.5;
        var dx = originX - cx;
        var dy = originY - cy;
        el.style.setProperty('--env-dx', Math.round(dx) + 'px');
        el.style.setProperty('--env-dy', Math.round(dy) + 'px');
      });

      cards.forEach(function (el, i) {
        el.style.translate = saved[i].t;
        el.style.scale = saved[i].s;
      });

      if (envSection) {
        envSection.style.transform = prevSecTransform;
        envSection.style.transition = prevSecTransition;
      }

      if (prevState) document.body.dataset.envState = prevState;
      if (prevPhase) document.body.dataset.envPhase = prevPhase;
    }

    function setAccessibility(isOpen) {
      envelope.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      envelope.setAttribute(
        'aria-label',
        isOpen ? 'Close wedding invitation envelope' : 'Open wedding invitation envelope'
      );
    }

    function openEnvelope() {
      if (isBusy || state !== 'closed') return;
      clearTimers();

      if (reducedMotion) {
        state = 'open';
        document.body.dataset.envState = 'open';
        delete document.body.dataset.envPhase;
        setAccessibility(true);
        if (lenisInstance && typeof lenisInstance.resize === 'function') {
          lenisInstance.resize();
        }
        return;
      }

      isBusy = true;
      state = 'opening';
      delete document.body.dataset.envPhase;
      document.body.dataset.envState = 'opening';
      setAccessibility(true);

      schedule(function () {
        document.body.dataset.envPhase = 'cards';
      }, OPEN_CARDS_START_MS);

      schedule(function () {
        state = 'open';
        document.body.dataset.envState = 'open';
        delete document.body.dataset.envPhase;
        isBusy = false;
        if (lenisInstance && typeof lenisInstance.resize === 'function') {
          lenisInstance.resize();
        }
      }, OPEN_TOTAL_MS);
    }

    function runCloseSequence() {
      state = 'closing';
      delete document.body.dataset.envPhase;
      document.body.dataset.envState = 'closing';
      setAccessibility(false);

      schedule(function () {
        document.body.dataset.envPhase = 'flap';
      }, CLOSE_FLAP_START_MS);

      schedule(function () {
        state = 'closed';
        document.body.dataset.envState = 'closed';
        delete document.body.dataset.envPhase;
        isBusy = false;
        if (lenisInstance && typeof lenisInstance.resize === 'function') {
          lenisInstance.resize();
        }
      }, CLOSE_TOTAL_MS);
    }

    function closeEnvelope() {
      if (isBusy || state !== 'open') return;
      clearTimers();

      if (reducedMotion) {
        window.scrollTo(0, 0);
        state = 'closed';
        document.body.dataset.envState = 'closed';
        delete document.body.dataset.envPhase;
        setAccessibility(false);
        return;
      }

      isBusy = true;
      if (getScrollTop() > 10) {
        if (lenisInstance && typeof lenisInstance.scrollTo === 'function') {
          lenisInstance.scrollTo(0, { duration: 0.45 });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        schedule(runCloseSequence, 360);
      } else {
        runCloseSequence();
      }
    }

    function toggleEnvelope() {
      if (isBusy) return;
      if (state === 'closed') {
        openEnvelope();
      } else if (state === 'open') {
        closeEnvelope();
      }
    }

    // Measure offsets before locking into initial closed state so closed coordinates are exact
    measureOffsets();
    document.body.dataset.envState = 'closed';
    if (getScrollTop() > 0) window.scrollTo(0, 0);

    // Re-measure cleanly after fonts/layout settle and on debounced window resize
    window.addEventListener('load', function () {
      if (!isBusy) measureOffsets();
    });
    window.addEventListener('resize', function () {
      if (resizeTimer) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        if (!isBusy) measureOffsets();
      }, 150);
    });

    envelope.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      toggleEnvelope();
    });

    envelope.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleEnvelope();
      }
    });
  }

  function initInteractiveCards() {
    var page = document.body.dataset.page;
    if (page !== 'home-1' && page !== 'details') return;

    var reducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function bindPressFeedback(el, target) {
      function press() {
        target.classList.add('is-pressed');
      }
      function release() {
        target.classList.remove('is-pressed');
      }
      el.addEventListener('pointerdown', press, { passive: true });
      el.addEventListener('pointerup', release, { passive: true });
      el.addEventListener('pointercancel', release, { passive: true });
      el.addEventListener('pointerleave', release, { passive: true });
      el.addEventListener('blur', release, { passive: true });
    }

    if (page === 'details') {
      var mapBtn = document.getElementById('comp-mh113elz');
      if (mapBtn && mapBtn.dataset.icReady !== '1') {
        mapBtn.dataset.icReady = '1';
        mapBtn.classList.add('ic-map-btn');
        var innerBtn = mapBtn.querySelector('a, button') || mapBtn;
        bindPressFeedback(innerBtn, mapBtn);
      }
      return;
    }

    var CARD_CONFIG = [
      { id: 'comp-mgtzlj5s', theme: 'dark', cls: 'ic-card--details', hasBadge: false },
      { id: 'comp-mgtzomeb', theme: 'light', cls: 'ic-card--invite', hasBadge: false },
      { id: 'comp-mhr84a05', theme: 'light', cls: 'ic-card--schedule', hasBadge: false },
      { id: 'comp-mgtzudly', theme: 'light', cls: 'ic-card--party', hasBadge: true },
      { id: 'comp-mgtzwmwz', theme: 'dark', cls: 'ic-card--venue', hasBadge: true },
    ];

    var BADGE_ARROW_SVG =
      '<svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" focusable="false">' +
      '<path d="M4.5 11.5L11.5 4.5M6.2 4.5H11.5V9.8" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>';

    var hintStorageKey = 'at_card_hint_seen_v2';
    var hintAlreadyShown = false;
    try {
      hintAlreadyShown = window.sessionStorage.getItem(hintStorageKey) === '1';
    } catch (e) {
      hintAlreadyShown = false;
    }

    var entries = [];
    CARD_CONFIG.forEach(function (cfg) {
      var card = document.getElementById(cfg.id);
      if (!card || card.dataset.icReady === '1') return;
      var link = card.querySelector('a[data-testid="linkElement"]') || card.querySelector('a');
      if (!link) return;

      card.dataset.icReady = '1';
      card.classList.add('ic-card', 'ic-theme--' + cfg.theme, cfg.cls);
      link.classList.add('ic-link');

      if (cfg.hasBadge) {
        var badge = document.createElement('span');
        badge.className = 'ic-corner-badge';
        badge.setAttribute('aria-hidden', 'true');
        badge.innerHTML = BADGE_ARROW_SVG;
        link.appendChild(badge);
      }

      bindPressFeedback(link, card);
      entries.push({ card: card, link: link, entered: false, hinted: false });
    });

    if (!entries.length) return;

    function triggerHint(item, delayMs) {
      if (reducedMotion || hintAlreadyShown || item.hinted) return;
      item.hinted = true;
      window.setTimeout(function () {
        item.link.classList.add('ic-hint');
        item.link.addEventListener(
          'animationend',
          function () {
            item.link.classList.remove('ic-hint');
          },
          { once: true }
        );
      }, delayMs || 0);
    }

    function markHintSessionSeen() {
      if (hintAlreadyShown) return;
      try {
        window.sessionStorage.setItem(hintStorageKey, '1');
      } catch (e) {
        // ignore storage restrictions
      }
    }

    var observerStarted = false;
    function startCardObserver() {
      if (observerStarted) return;
      observerStarted = true;

      if (reducedMotion || typeof window.IntersectionObserver !== 'function') {
        entries.forEach(function (item) {
          item.entered = true;
          item.link.classList.add('ic-entered');
        });
        return;
      }

      var vh = window.innerHeight || document.documentElement.clientHeight || 800;
      var pending = [];

      entries.forEach(function (item, idx) {
        var rect = item.card.getBoundingClientRect();
        if (rect.top < vh * 0.96 && rect.bottom > 0) {
          item.entered = true;
          item.link.classList.add('ic-entered');
          triggerHint(item, 280 + idx * 140);
        } else {
          item.link.classList.add('ic-pending');
          pending.push(item);
        }
      });

      if (!pending.length) {
        markHintSessionSeen();
        return;
      }

      var obs = new window.IntersectionObserver(
        function (ioEntries, observer) {
          var batch = ioEntries.filter(function (e) {
            return e.isIntersecting;
          });
          if (!batch.length) return;

          batch.forEach(function (e, i) {
            var item = entries.find(function (it) {
              return it.card === e.target;
            });
            if (!item || item.entered) return;
            item.entered = true;
            item.link.style.setProperty('--ic-enter-delay', Math.min(i * 90, 270) + 'ms');
            window.requestAnimationFrame(function () {
              item.link.classList.remove('ic-pending');
              item.link.classList.add('ic-entered');
            });
            triggerHint(item, 420 + i * 130);
            observer.unobserve(e.target);
          });

          if (entries.every(function (it) { return it.entered; })) {
            markHintSessionSeen();
          }
        },
        { root: null, rootMargin: '0px 0px -6% 0px', threshold: 0.14 }
      );

      pending.forEach(function (item) {
        obs.observe(item.card);
      });
    }

    // Activate scroll-entrance & first-visit hint cleanly once the envelope reaches "open"
    if (document.body.dataset.envState === 'open') {
      startCardObserver();
    } else if (typeof window.MutationObserver === 'function') {
      var envWatcher = new window.MutationObserver(function () {
        if (document.body.dataset.envState === 'open') {
          envWatcher.disconnect();
          startCardObserver();
        }
      });
      envWatcher.observe(document.body, {
        attributes: true,
        attributeFilter: ['data-env-state'],
      });
    }
  }

  function onReady() {
    initCleanUrls();
    initLenis();
    buildMobileNav();
    initNavbarScrollBehavior();
    initInteractiveEnvelope();
    initInteractiveCards();
    initScrollReveal();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', onReady);
  } else {
    onReady();
  }
})();
