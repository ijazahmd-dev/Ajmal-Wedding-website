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

  var NAV_ITEMS = [
    { label: 'HOME', href: 'home-1.html', external: false },
    { label: 'DETAILS', href: 'details.html', external: false },
    { label: 'TRAVEL & STAY', href: 'travel-stay.html', external: false },
    { label: 'WEDDING PARTY', href: 'wedding-party.html', external: false },
    { label: 'RSVP', href: 'rsvp.html', external: false },
    {
      label: 'REGISTRY',
      href: 'https://www.myregistry.com/wedding-registry/mercedes-cabrera-and-yunadi-bogatyrev-/5000326',
      external: true,
    },
    { label: 'SCHEDULE', href: 'schedule-1.html', external: false },
  ];

  var LOGO_SRC = 'assets/monogram-black.png';

  function buildMobileNav() {
    if (document.body.dataset.page === 'index') return;
    if (document.querySelector('.mobile-top-bar')) return;

    var bar = document.createElement('div');
    bar.className = 'mobile-top-bar';
    bar.innerHTML =
      '<a class="mobile-top-bar__logo" href="home-1.html" aria-label="Home">' +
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
      return '<a href="' + item.href + '"' + attrs + '>' + item.label + '</a>';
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

  function onReady() {
    initLenis();
    buildMobileNav();
    initNavbarScrollBehavior();
    initScrollReveal();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', onReady);
  } else {
    onReady();
  }
})();
