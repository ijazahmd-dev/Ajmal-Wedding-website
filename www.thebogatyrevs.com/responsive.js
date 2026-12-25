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
    var HIDE_THRESHOLD = 16;
    var SHOW_THRESHOLD = 8;
    var isHidden = null;
    var ticking = false;

    function refreshNavElements() {
      navElements = [];
      selectors.forEach(function (sel) {
        var el = document.querySelector(sel);
        if (el) navElements.push(el);
      });
    }

    refreshNavElements();
    if (!navElements.length) return;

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

    // Expose refresh hook so soft navigation reuses the single listener cleanly
    window.__refreshNavState = function () {
      refreshNavElements();
      isHidden = null;
      navElements.forEach(function (el) {
        el.classList.remove('is-nav-hidden');
      });
      applyState(getScrollTop());
    };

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
      'assets/closed-envelope.png?v=2',
      'assets/open-envelope.png?v=10',
      'assets/footer-banner-illustrated.jpg?v=2',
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

    // Reuse server/static-rendered .env-rig when already present (zero flash & zero image re-decode)
    var innerSlot = envelope.querySelector('[data-testid="linkElement"]') || envelope;
    if (!innerSlot.querySelector('.env-rig')) {
      innerSlot.innerHTML =
        '<div class="env-rig" aria-hidden="true">' +
          '<div class="env-body">' +
            '<div class="env-closed-title">' +
              '<img class="env-closed-title-img" fetchpriority="high" src="' + CLOSED_TITLE_SRC + '" alt="" decoding="sync" />' +
            '</div>' +
            '<div class="env-closed-pocket">' +
              '<img class="env-closed-pocket-img" fetchpriority="high" src="assets/closed-envelope.png?v=2" alt="" decoding="sync" />' +
            '</div>' +
            '<div class="env-pocket-window">' +
              '<img class="env-pocket-open-img" src="assets/open-envelope.png?v=10" alt="" decoding="sync" />' +
            '</div>' +
            '<div class="env-flap-3d">' +
              '<div class="env-flap-face env-flap-front">' +
                '<img class="env-flap-front-img" fetchpriority="high" src="assets/closed-envelope.png?v=2" alt="" decoding="sync" />' +
                '<span class="env-flap-tip-patch"></span>' +
              '</div>' +
              '<div class="env-flap-face env-flap-back">' +
                '<img class="env-flap-back-img" src="assets/open-envelope.png?v=10" alt="" decoding="sync" />' +
              '</div>' +
            '</div>' +
            '<div class="env-seal-glow"></div>' +
            '<div class="env-seal-pin">' +
              '<img class="env-seal-pin-img" fetchpriority="high" src="assets/closed-envelope.png?v=2" alt="" decoding="sync" />' +
            '</div>' +
            '<div class="env-closed-cta">' +
              '<img class="env-closed-cta-img" src="' + CLOSED_CTA_SRC + '" alt="" decoding="sync" />' +
            '</div>' +
          '</div>' +
        '</div>';
    }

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

    var hasOpenedInSession = Boolean(window.__atEnvelopeOpened);

    function openEnvelope() {
      if (isBusy || state !== 'closed') return;
      clearTimers();

      if (reducedMotion) {
        state = 'open';
        window.__atEnvelopeOpened = true;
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
        window.__atEnvelopeOpened = true;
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

    // Measure offsets before locking into initial state so coordinates are exact
    measureOffsets();
    if (hasOpenedInSession && window.__atSoftNavReturn) {
      state = 'open';
      document.body.dataset.envState = 'open';
      delete document.body.dataset.envPhase;
      setAccessibility(true);
    } else {
      document.body.dataset.envState = 'closed';
      if (getScrollTop() > 0) window.scrollTo(0, 0);
    }
    window.__atSoftNavReturn = false;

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

  /* ==========================================================================
     PERSISTENT BACKGROUND MUSIC (single shared <audio> instance + soft fades)
     ========================================================================== */
  var MUSIC_CONFIG = {
    src: window.WEDDING_MUSIC_SRC || '/audio/wedding-song.mp3',
    targetVolume: 0.42,
    fadeInMs: 900,
    fadeOutMs: 550,
    storageKey: 'at_bg_music_pref_v1',
  };

  function initBackgroundMusic() {
    if (document.getElementById('at-music-btn')) return;

    var audio = document.getElementById('at-bg-audio');
    if (!audio) {
      audio = document.createElement('audio');
      audio.id = 'at-bg-audio';
      audio.src = MUSIC_CONFIG.src;
      audio.loop = true;
      audio.preload = 'metadata';
      audio.playsInline = true;
      audio.setAttribute('playsinline', '');
      audio.setAttribute('aria-hidden', 'true');
      audio.volume = 0;
      document.body.appendChild(audio);
    }

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'at-music-btn';
    btn.className = 'at-music-btn is-paused';
    btn.setAttribute('aria-label', 'Play background music');
    btn.setAttribute('aria-pressed', 'false');
    btn.setAttribute('title', 'Play background music');
    btn.innerHTML =
      '<span class="at-music-btn__ring" aria-hidden="true"></span>' +
      '<svg class="at-music-btn__icon at-music-btn__icon--on" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M9 18V6l11-2v12"></path>' +
        '<circle cx="6.5" cy="18" r="2.5"></circle>' +
        '<circle cx="17.5" cy="16" r="2.5"></circle>' +
      '</svg>' +
      '<svg class="at-music-btn__icon at-music-btn__icon--off" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M9 18V6l11-2v12"></path>' +
        '<circle cx="6.5" cy="18" r="2.5"></circle>' +
        '<circle cx="17.5" cy="16" r="2.5"></circle>' +
        '<line x1="3.5" y1="3.5" x2="20.5" y2="20.5"></line>' +
      '</svg>';
    document.body.appendChild(btn);

    var fadeRaf = null;
    var fadeToken = 0;
    var hasAudioError = false;
    var interactionBound = false;
    var autoplayAttempted = false;

    function readPref() {
      try {
        return window.localStorage.getItem(MUSIC_CONFIG.storageKey);
      } catch (e) {
        return null;
      }
    }

    function writePref(val) {
      try {
        window.localStorage.setItem(MUSIC_CONFIG.storageKey, val);
      } catch (e) {
        // ignore storage restrictions
      }
    }

    function setVisualState(isPlaying) {
      btn.classList.toggle('is-playing', isPlaying);
      btn.classList.toggle('is-paused', !isPlaying);
      btn.setAttribute('aria-pressed', isPlaying ? 'true' : 'false');
      var label = isPlaying ? 'Pause background music' : 'Play background music';
      btn.setAttribute('aria-label', label);
      btn.setAttribute('title', label);
    }

    function cancelFade() {
      fadeToken++;
      if (fadeRaf !== null) {
        window.cancelAnimationFrame(fadeRaf);
        fadeRaf = null;
      }
    }

    function fadeVolume(to, durationMs, onDone) {
      cancelFade();
      var token = fadeToken;
      var from = 0;
      try {
        from = audio.volume;
      } catch (e) {
        if (onDone) onDone();
        return;
      }
      var start = performance.now();
      var dur = Math.max(80, durationMs);

      function step(now) {
        if (token !== fadeToken) return;
        var t = Math.min(1, (now - start) / dur);
        // Smooth ease-in-out
        var eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        try {
          audio.volume = Math.max(0, Math.min(1, from + (to - from) * eased));
        } catch (e) {
          // iOS Safari ignores programmatic volume changes; finish silently
        }
        if (t < 1) {
          fadeRaf = window.requestAnimationFrame(step);
        } else {
          fadeRaf = null;
          if (onDone) onDone();
        }
      }

      fadeRaf = window.requestAnimationFrame(step);
    }

    function removeFirstInteractionListeners() {
      if (!interactionBound) return;
      interactionBound = false;
      document.removeEventListener('pointerdown', onFirstInteraction, true);
      document.removeEventListener('touchend', onFirstInteraction, true);
      document.removeEventListener('keydown', onFirstInteraction, true);
    }

    function startPlayback(fromUserGesture) {
      if (hasAudioError) {
        setVisualState(false);
        return;
      }
      try {
        if (audio.paused) {
          audio.volume = 0;
        }
      } catch (e) {
        // ignore read-only volume platforms
      }

      var playPromise;
      try {
        playPromise = audio.play();
      } catch (e) {
        setVisualState(false);
        return;
      }

      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(function () {
            removeFirstInteractionListeners();
            setVisualState(true);
            fadeVolume(MUSIC_CONFIG.targetVolume, MUSIC_CONFIG.fadeInMs);
          })
          .catch(function () {
            setVisualState(false);
            if (!fromUserGesture && readPref() !== 'off') {
              bindFirstInteraction();
            }
          });
      } else {
        removeFirstInteractionListeners();
        setVisualState(true);
        fadeVolume(MUSIC_CONFIG.targetVolume, MUSIC_CONFIG.fadeInMs);
      }
    }

    function pausePlayback() {
      removeFirstInteractionListeners();
      setVisualState(false);
      if (audio.paused) return;
      fadeVolume(0, MUSIC_CONFIG.fadeOutMs, function () {
        try {
          audio.pause();
        } catch (e) {
          // ignore
        }
      });
    }

    function onFirstInteraction(e) {
      if (e && e.target && btn.contains(e.target)) {
        // Let the button's own click handler manage toggle cleanly without double firing
        removeFirstInteractionListeners();
        return;
      }
      removeFirstInteractionListeners();
      if (readPref() === 'off') return;
      startPlayback(true);
    }

    function bindFirstInteraction() {
      if (interactionBound || hasAudioError) return;
      interactionBound = true;
      document.addEventListener('pointerdown', onFirstInteraction, true);
      document.addEventListener('touchend', onFirstInteraction, true);
      document.addEventListener('keydown', onFirstInteraction, true);
    }

    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      removeFirstInteractionListeners();
      if (hasAudioError) {
        // Allow retrying once in case user replaced the audio file
        hasAudioError = false;
        audio.load();
      }
      if (audio.paused || btn.classList.contains('is-paused')) {
        writePref('on');
        startPlayback(true);
      } else {
        writePref('off');
        pausePlayback();
      }
    });

    audio.addEventListener('error', function () {
      hasAudioError = true;
      cancelFade();
      removeFirstInteractionListeners();
      setVisualState(false);
      btn.classList.add('is-unavailable');
    });

    audio.addEventListener('canplay', function () {
      hasAudioError = false;
      btn.classList.remove('is-unavailable');
    });

    audio.addEventListener('ended', function () {
      // Defensive fallback alongside loop=true
      if (readPref() !== 'off' && !hasAudioError) {
        audio.currentTime = 0;
        startPlayback(true);
      }
    });

    // Respect explicit saved preference; never autoplay when visitor turned music off
    var pref = readPref();
    if (pref === 'off') {
      setVisualState(false);
    } else if (!autoplayAttempted) {
      autoplayAttempted = true;
      startPlayback(false);
    }
  }

  /* ==========================================================================
     SEAMLESS SOFT NAVIGATION (keeps single <audio> instance playing with 0 gap
     and eliminates abrupt full-page reloads across all internal wedding routes)
     ========================================================================== */
  function initSoftNavigation() {
    if (window.__atSoftNavBound) return;
    window.__atSoftNavBound = true;

    var pageCache = new Map();
    var isNavigating = false;
    var INTERNAL_PATHS = {
      '/': true,
      '/details': true,
      '/venue': true,
      '/wedding-party': true,
      '/schedule': true,
      '/rsvp': true,
      '/home-1.html': true,
      '/details.html': true,
      '/travel-stay.html': true,
      '/wedding-party.html': true,
      '/schedule-1.html': true,
      '/rsvp.html': true,
    };

    function isPageSpecificStyle(el) {
      if (!el || el.tagName !== 'STYLE') return false;
      if (el.id && /^(css_|stylableCss_|compCssMappers_)/.test(el.id) && el.id !== 'css_masterPage') {
        return true;
      }
      var dh = el.getAttribute('data-href') || '';
      if (dh && (/StylableButton/.test(dh) || /events-viewer/.test(dh))) {
        return true;
      }
      return false;
    }

    function syncPageStyles(nextDoc) {
      var head = document.head;
      var currentStyles = Array.from(head.querySelectorAll('style'));
      currentStyles.forEach(function (el) {
        if (isPageSpecificStyle(el)) {
          el.parentNode.removeChild(el);
        }
      });

      var nextStyles = Array.from(nextDoc.head.querySelectorAll('style'));
      var anchor = head.querySelector('link[href^="responsive.css"]');
      nextStyles.forEach(function (el) {
        if (!isPageSpecificStyle(el)) return;
        var clone = document.createElement('style');
        if (el.id) clone.id = el.id;
        Array.from(el.attributes).forEach(function (attr) {
          if (attr.name !== 'id') clone.setAttribute(attr.name, attr.value);
        });
        clone.textContent = el.textContent;
        if (anchor && anchor.parentNode) {
          anchor.parentNode.insertBefore(clone, anchor);
        } else {
          head.appendChild(clone);
        }
      });
    }

    function fetchPageHtml(url) {
      if (pageCache.has(url)) {
        return Promise.resolve(pageCache.get(url));
      }
      return window.fetch(url, { credentials: 'same-origin' }).then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.text().then(function (text) {
          pageCache.set(url, text);
          return text;
        });
      });
    }

    function closeMobileMenuIfOpen() {
      var overlay = document.querySelector('.mobile-menu-overlay.is-open');
      if (!overlay) return;
      overlay.classList.remove('is-open');
      var toggleBtn = document.querySelector('.mobile-top-bar__toggle');
      if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
      if (lenisInstance && typeof lenisInstance.start === 'function') {
        lenisInstance.start();
      }
    }

    function navigateTo(url, pushHistory) {
      if (isNavigating) return;
      var parsedUrl;
      try {
        parsedUrl = new URL(url, window.location.href);
      } catch (e) {
        window.location.href = url;
        return;
      }

      var cacheKey = parsedUrl.pathname;
      if (parsedUrl.pathname === window.location.pathname && parsedUrl.hash) {
        return;
      }

      isNavigating = true;
      closeMobileMenuIfOpen();

      var mainEl = document.getElementById('PAGES_CONTAINER');
      if (mainEl) mainEl.classList.add('is-swapping');

      fetchPageHtml(cacheKey)
        .then(function (html) {
          var parser = new window.DOMParser();
          var nextDoc = parser.parseFromString(html, 'text/html');
          var nextMain = nextDoc.getElementById('PAGES_CONTAINER');
          var nextBody = nextDoc.body;
          if (!nextMain || !mainEl || !nextBody) {
            throw new Error('Missing page shell');
          }

          var prevPage = document.body.dataset.page;
          var nextPage = nextBody.dataset.page || '';

          // Swap page-specific styles, background group, masterPage class & metadata cleanly
          syncPageStyles(nextDoc);
          var curBg = document.getElementById('BACKGROUND_GROUP');
          var nextBg = nextDoc.getElementById('BACKGROUND_GROUP');
          if (curBg && nextBg) {
            curBg.className = nextBg.className;
            curBg.innerHTML = nextBg.innerHTML;
          }
          var curMp = document.getElementById('masterPage');
          var nextMp = nextDoc.getElementById('masterPage');
          if (curMp && nextMp) {
            curMp.className = nextMp.className;
          }
          document.title = nextDoc.title;
          document.body.dataset.page = nextPage;

          if (nextPage === 'home-1') {
            window.__atSoftNavReturn = Boolean(window.__atEnvelopeOpened && prevPage && prevPage !== 'home-1');
            document.body.dataset.envState = window.__atSoftNavReturn ? 'open' : 'closed';
            delete document.body.dataset.envPhase;
          } else {
            delete document.body.dataset.envState;
            delete document.body.dataset.envPhase;
          }

          // Replace only <main id="PAGES_CONTAINER"> so <audio> & floating button never restart
          mainEl.innerHTML = nextMain.innerHTML;

          // Sync page-specific footer banner image without interrupting persistent audio
          var curFooterImg = document.getElementById('img_comp-mgtwyxyx');
          var nextFooterImg = nextDoc.getElementById('img_comp-mgtwyxyx');
          if (curFooterImg && nextFooterImg) {
            curFooterImg.setAttribute('src', nextFooterImg.getAttribute('src') || '');
            curFooterImg.setAttribute('srcset', nextFooterImg.getAttribute('srcset') || nextFooterImg.getAttribute('srcSet') || '');
            curFooterImg.setAttribute('alt', nextFooterImg.getAttribute('alt') || '');
            curFooterImg.setAttribute('width', nextFooterImg.getAttribute('width') || '');
            curFooterImg.setAttribute('height', nextFooterImg.getAttribute('height') || '');
            curFooterImg.setAttribute('style', nextFooterImg.getAttribute('style') || '');
          }

          if (pushHistory) {
            window.history.pushState({ atSoftNav: true }, '', parsedUrl.pathname + parsedUrl.search + parsedUrl.hash);
          }

          // Reset scroll position to top cleanly
          if (lenisInstance && typeof lenisInstance.scrollTo === 'function') {
            lenisInstance.scrollTo(0, { immediate: true });
          }
          window.scrollTo(0, 0);

          // Re-initialize page features without duplicating global listeners
          initCleanUrls();
          if (typeof window.__refreshNavState === 'function') {
            window.__refreshNavState();
          }
          if (nextPage === 'home-1') {
            initInteractiveEnvelope();
          }
          initInteractiveCards();
          initScrollReveal();

          if (lenisInstance && typeof lenisInstance.resize === 'function') {
            lenisInstance.resize();
          }

          window.requestAnimationFrame(function () {
            mainEl.classList.remove('is-swapping');
            isNavigating = false;
          });
        })
        .catch(function () {
          isNavigating = false;
          window.location.href = parsedUrl.href;
        });
    }

    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      var anchor = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!anchor) return;
      if (anchor.hasAttribute('download')) return;
      var target = anchor.getAttribute('target');
      if (target && target !== '_self') return;

      var rawHref = anchor.getAttribute('href');
      if (!rawHref || rawHref.charAt(0) === '#' || /^(mailto:|tel:|javascript:)/i.test(rawHref)) {
        return;
      }

      var resolved;
      try {
        resolved = new URL(anchor.href, window.location.href);
      } catch (err) {
        return;
      }

      if (resolved.origin !== window.location.origin) return;

      var pathKey = resolved.pathname;
      if (!INTERNAL_PATHS[pathKey]) return;

      // Same page without hash -> scroll smoothly to top without reloading
      if (pathKey === window.location.pathname && !resolved.hash) {
        e.preventDefault();
        closeMobileMenuIfOpen();
        if (lenisInstance && typeof lenisInstance.scrollTo === 'function') {
          lenisInstance.scrollTo(0, { duration: 0.65 });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        return;
      }

      e.preventDefault();
      navigateTo(resolved.href, true);
    });

    window.addEventListener('popstate', function () {
      navigateTo(window.location.href, false);
    });
  }

  function onReady() {
    initCleanUrls();
    initLenis();
    buildMobileNav();
    initNavbarScrollBehavior();
    initInteractiveEnvelope();
    initInteractiveCards();
    initScrollReveal();
    initBackgroundMusic();
    initSoftNavigation();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', onReady);
  } else {
    onReady();
  }
})();
